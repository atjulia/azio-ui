/** Turns the examples of a component (`*.examples.tsx`) into the code that the site shows. */
import { format } from 'prettier';
import ts from 'typescript';

export interface ExampleCode {
  name: string;
  text: string;
  code: string;
}

/** Each exported function is an example, and its comment is the text that comes before it. */
export async function readExamples(file: string, source: string): Promise<ExampleCode[]> {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  /** What the examples use from the rest of the file: data and components. */
  const shared = new Map<string, ts.Statement>();
  const examples: (ts.FunctionDeclaration & { name: ts.Identifier; body: ts.FunctionBody })[] = [];

  for (const statement of tree.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name && statement.body) {
      const { name, body } = statement;
      if (statement.modifiers?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword)) {
        examples.push(Object.assign(statement, { name, body }));
      } else shared.set(name.text, statement);
    } else if (ts.isVariableStatement(statement)) {
      for (const { name } of statement.declarationList.declarations) {
        if (ts.isIdentifier(name)) shared.set(name.text, statement);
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

  /**
   * The shared parts that a node uses, and the ones that those use. Functions first, from the one that the example
   * shows; then the data, in the order of the file, because one may be made from the other.
   */
  function dependencies(from: ts.Node) {
    const found = new Set<ts.Statement>();
    const visit = (node: ts.Node) => {
      if (ts.isIdentifier(node)) {
        const { parent } = node;
        const isName =
          (ts.isPropertyAccessExpression(parent) ||
            ts.isPropertyAssignment(parent) ||
            ts.isJsxAttribute(parent)) &&
          parent.name === node;
        const statement = isName ? undefined : shared.get(node.text);
        if (statement && !found.has(statement)) {
          found.add(statement);
          visit(statement);
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(from);
    const functions = [...found].filter(ts.isFunctionDeclaration);
    const data = [...found].filter((item) => !ts.isFunctionDeclaration(item));
    return [...functions, ...data.sort((a, b) => a.pos - b.pos)];
  }

  /** What matters in an example: without the function around it, when it only returns something. */
  function codeOf({ name, body }: (typeof examples)[number]) {
    const [first] = body.statements;
    if (!first || !ts.isReturnStatement(first) || !first.expression) {
      return `function ${name.text}() ${body.getText(tree)}`;
    }
    let result = first.expression;
    while (ts.isParenthesizedExpression(result)) result = result.expression;
    // `<Tasks />` only mounts a component of this file, and the code of that one comes next.
    const isMount =
      ts.isJsxSelfClosingElement(result) &&
      result.attributes.properties.length === 0 &&
      shared.has(result.tagName.getText(tree));
    return isMount ? '' : result.getText(tree);
  }

  async function tidy(part: string) {
    const code = await format(part, { parser: 'typescript', singleQuote: true, printWidth: 84 });
    // JSX on its own is not a statement to whoever reads it.
    return code.trim().replace(/^(<[\s\S]*>);$/, '$1');
  }

  return Promise.all(
    examples.map(async (example) => {
      const rest = dependencies(example.body).map((statement) => statement.getText(tree));
      // The example comes before its data: a long list would hide what matters.
      const code = await Promise.all([codeOf(example), ...rest].filter(Boolean).map(tidy));
      return { name: example.name.text, text: comment(example), code: code.join('\n\n') };
    }),
  );
}
