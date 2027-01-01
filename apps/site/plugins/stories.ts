/** Turns the examples of a component (`*.stories.tsx`) into the code that the site shows. */
import { format } from 'prettier';
import ts from 'typescript';

export interface StoryCode {
  name: string;
  text: string;
  code: string;
}

/** Without `satisfies`, `as`, `!` and parentheses. */
function unwrap(node: ts.Expression): ts.Expression {
  return ts.isSatisfiesExpression(node) ||
    ts.isAsExpression(node) ||
    ts.isNonNullExpression(node) ||
    ts.isParenthesizedExpression(node)
    ? unwrap(node.expression)
    : node;
}

type Values = Map<string, ts.Expression>;

/** `fn()`, which only exists to show the calls in Storybook. */
const isSpy = (node: ts.Expression) =>
  ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'fn';

export async function readStories(file: string, source: string): Promise<StoryCode[]> {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  /** What the examples use from the rest of the file: data and components. */
  const shared = new Map<string, ts.Statement>();
  const constants: Values = new Map();
  const stories: { name: string; text: string; object: ts.ObjectLiteralExpression }[] = [];

  for (const statement of tree.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name) {
      shared.set(statement.name.text, statement);
    }
    if (!ts.isVariableStatement(statement)) continue;
    const exported = statement.modifiers?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword);
    for (const { name, initializer } of statement.declarationList.declarations) {
      if (!ts.isIdentifier(name) || !initializer) continue;
      const value = unwrap(initializer);
      constants.set(name.text, value);
      if (!exported) {
        if (name.text !== 'meta' && !isSpy(value)) shared.set(name.text, statement);
      } else if (ts.isObjectLiteralExpression(value)) {
        stories.push({ name: name.text, text: comment(statement), object: value });
      }
    }
  }

  function comment(node: ts.Node) {
    const text = ts
      .getJSDocCommentsAndTags(node)
      .map((doc) => (ts.isJSDoc(doc) ? ts.getTextOfJSDocComment(doc.comment) : ''))
      .join(' ');
    return text.replace(/\s*\n\s*/g, ' ').trim();
  }

  /** The object that an expression leads to: itself, a constant or a part of one. */
  function objectOf(node: ts.Expression): ts.ObjectLiteralExpression | undefined {
    const value = unwrap(node);
    if (ts.isObjectLiteralExpression(value)) return value;
    const found = ts.isIdentifier(value)
      ? constants.get(value.text)
      : ts.isPropertyAccessExpression(value)
        ? member(value)
        : undefined;
    return found && objectOf(found);
  }

  function member(node: ts.PropertyAccessExpression) {
    const object = objectOf(node.expression);
    return object && values(object).get(node.name.text);
  }

  function values(object: ts.ObjectLiteralExpression): Values {
    const result: Values = new Map();
    for (const property of object.properties) {
      if (ts.isSpreadAssignment(property)) {
        const spread = objectOf(property.expression);
        if (spread) for (const [key, value] of values(spread)) result.set(key, value);
      } else if (ts.isPropertyAssignment(property) && !ts.isComputedPropertyName(property.name)) {
        result.set(property.name.text, property.initializer);
      } else if (ts.isShorthandPropertyAssignment(property)) {
        result.set(property.name.text, property.name);
      }
    }
    return result;
  }

  const meta = values(objectOf(constants.get('meta')!)!);
  const component = meta.get('component')?.getText(tree) ?? '';
  const argsOf = (node: ts.Expression | undefined): Values => {
    const object = node && objectOf(node);
    return object ? values(object) : new Map();
  };

  function attribute(key: string, value: ts.Expression) {
    if (value.kind === ts.SyntaxKind.TrueKeyword) return key;
    return ts.isStringLiteralLike(value) && !/["\n\\]/.test(value.text)
      ? `${key}="${value.text}"`
      : `${key}={${value.getText(tree)}}`;
  }

  /** The arguments as attributes, except for the ones that only exist to feed Storybook. */
  function attributes(args: Values, skip: ReadonlySet<string>) {
    const used: ts.Node[] = [];
    const text = [...args].flatMap(([key, node]) => {
      const value = unwrap(node);
      if (key === 'children' || skip.has(key)) return [];
      if (isSpy(value) || value.getText(tree) === 'undefined') return [];
      used.push(value);
      return [attribute(key, value)];
    });
    return { text: text.join(' '), used };
  }

  function childrenOf(args: Values) {
    const node = args.get('children');
    if (!node) return null;
    const value = unwrap(node);
    if (value.getText(tree) === 'undefined') return null;
    if (ts.isStringLiteralLike(value)) return { text: value.text, node: value };
    const isJsx = ts.isJsxElement(value) || ts.isJsxSelfClosingElement(value);
    return { text: isJsx ? value.getText(tree) : `{${value.getText(tree)}}`, node: value };
  }

  /** The `invalid` of `args.invalid`. */
  const argument = (node: ts.Expression | undefined) =>
    node && ts.isPropertyAccessExpression(node) && node.expression.getText(tree) === 'args'
      ? node.name.text
      : null;

  /** The text of a node with the arguments replaced by what they are. */
  function write(node: ts.Node, args: Values, spies: ReadonlySet<string> = new Set()) {
    const edits: { from: number; to: number; text: string }[] = [];
    const used: ts.Node[] = [node];
    const replace = (child: ts.Node, text: string) =>
      edits.push({ from: child.getStart(tree), to: child.end, text });
    const visit = (child: ts.Node) => {
      if (ts.isExpression(child) && isSpy(child)) {
        replace(child, '() => {}');
        return;
      }
      // `args.onValueChange?.(value)`: only tells Storybook about it.
      if (
        ts.isExpressionStatement(child) &&
        ts.isCallExpression(child.expression) &&
        (argument(child.expression.expression) ||
          spies.has(child.expression.expression.getText(tree)))
      ) {
        replace(child, '');
        return;
      }
      if (ts.isJsxAttribute(child) && child.initializer && ts.isJsxExpression(child.initializer)) {
        // `invalid={args.invalid}`: with the value, or without the attribute.
        const key = argument(child.initializer.expression);
        if (key) {
          const value = args.get(key);
          if (value) used.push(value);
          replace(child, value ? attribute(child.name.getText(tree), unwrap(value)) : '');
          return;
        }
      }
      if (ts.isJsxSpreadAttribute(child) && ts.isBinaryExpression(unwrap(child.expression))) {
        // `{...(args.color && { color: args.color })}`
        const key = argument((unwrap(child.expression) as ts.BinaryExpression).left);
        if (key) {
          const value = args.get(key);
          replace(child, value ? attribute(key, unwrap(value)) : '');
          return;
        }
      }
      const key = ts.isExpression(child) ? argument(child) : null;
      if (key) {
        replace(child, args.get(key)?.getText(tree) ?? 'undefined');
        return;
      }
      if (ts.isJsxSpreadAttribute(child) && child.expression.getText(tree) === 'args') {
        const element = child.parent.parent;
        const own = new Set(
          child.parent.properties.flatMap((item) =>
            ts.isJsxAttribute(item) ? [item.name.getText(tree)] : [],
          ),
        );
        const written = attributes(args, own);
        used.push(...written.used);
        replace(child, written.text);
        const children = childrenOf(args);
        if (children && ts.isJsxSelfClosingElement(element)) {
          used.push(children.node);
          const tag = element.tagName.getText(tree);
          edits.push({
            from: element.end - 2,
            to: element.end,
            text: `>${children.text}</${tag}>`,
          });
        }
      }
      ts.forEachChild(child, visit);
    };
    visit(node);

    const start = node.getStart(tree);
    let text = node.getText(tree);
    for (const edit of edits.sort((a, b) => b.from - a.from)) {
      text = text.slice(0, edit.from - start) + edit.text + text.slice(edit.to - start);
    }
    return { text, used };
  }

  /**
   * The shared parts that these nodes use, and the ones that those use. Functions first, from the one that the
   * example shows; then the data, in the order of the file, because one may be made from the other.
   */
  function dependencies(nodes: ts.Node[]) {
    const found = new Set<ts.Statement>();
    const visit = (node: ts.Node) => {
      if (ts.isIdentifier(node)) {
        const isName =
          (ts.isPropertyAccessExpression(node.parent) && node.parent.name === node) ||
          (ts.isPropertyAssignment(node.parent) && node.parent.name === node) ||
          (ts.isJsxAttribute(node.parent) && node.parent.name === node);
        const statement = isName ? undefined : shared.get(node.text);
        if (statement && !found.has(statement)) {
          found.add(statement);
          visit(statement);
        }
      }
      ts.forEachChild(node, visit);
    };
    nodes.forEach(visit);
    const functions = [...found].filter(ts.isFunctionDeclaration);
    const data = [...found].filter((item) => !ts.isFunctionDeclaration(item));
    return [...functions, ...data.sort((a, b) => a.pos - b.pos)];
  }

  /** `<Example />`: only mounts a component that the code already shows. */
  function mounted(node: ts.Expression) {
    const value = unwrap(node);
    return ts.isJsxSelfClosingElement(value) && value.attributes.properties.length === 0
      ? value.tagName.getText(tree)
      : null;
  }

  function codeOf(story: ts.ObjectLiteralExpression) {
    const own = values(story);
    const args: Values = new Map([...argsOf(meta.get('args')), ...argsOf(own.get('args'))]);
    let render = own.get('render') ?? meta.get('render');
    while (render && ts.isPropertyAccessExpression(unwrap(render))) {
      render = member(unwrap(render) as ts.PropertyAccessExpression);
    }
    const body = render && unwrap(render);

    if (body && ts.isFunctionExpression(body)) {
      const parameter = body.parameters[0]?.name;
      const spies = new Set(
        parameter && ts.isObjectBindingPattern(parameter)
          ? parameter.elements.map((item) => item.name.getText(tree))
          : [],
      );
      const { text, used } = write(body.body, args, spies);
      const name = body.name?.text ?? 'Render';
      return { parts: [`function ${name === 'Render' ? 'Example' : name}() ${text}`], used };
    }

    if (!body || !ts.isArrowFunction(body)) {
      const { text, used } = attributes(args, new Set());
      const children = childrenOf(args);
      const jsx = children
        ? `<${component} ${text}>${children.text}</${component}>`
        : `<${component} ${text} />`;
      return { parts: [jsx], used: children ? [...used, children.node] : used };
    }

    if (!ts.isBlock(body.body)) {
      const name = mounted(body.body);
      // Comes from the shared part of the file, which is added later.
      if (name && shared.has(name)) return { parts: [], used: [body.body] };
      const { text, used } = write(unwrap(body.body), args);
      return { parts: [text], used };
    }

    const { statements } = body.body;
    const last = statements.at(-1);
    const result = last && ts.isReturnStatement(last) && last.expression;
    if (!result) return { parts: [body.body.getText(tree)], used: [body.body] };
    const declared = statements.slice(0, -1);
    const name = mounted(result);
    const isLocal = declared.some(
      (item) => ts.isFunctionDeclaration(item) && item.name?.text === name,
    );
    const pieces = [...declared.map((item) => write(item, args))];
    if (!isLocal) pieces.push(write(unwrap(result), args));
    return { parts: pieces.map(({ text }) => text), used: pieces.flatMap(({ used }) => used) };
  }

  async function tidy(part: string) {
    const code = await format(part, { parser: 'typescript', singleQuote: true, printWidth: 84 });
    // JSX on its own is not a statement to whoever reads it.
    return code.trim().replace(/^(<[\s\S]*>);$/, '$1');
  }

  return Promise.all(
    stories.map(async ({ name, text, object }) => {
      const { parts, used } = codeOf(object);
      const rest = dependencies(used).map((statement) => statement.getText(tree));
      // The example comes before its data: a long list would hide what matters.
      const code = await Promise.all([...parts, ...rest].map(tidy));
      return { name, text, code: code.filter(Boolean).join('\n\n') };
    }),
  );
}
