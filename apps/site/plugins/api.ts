/** Reads the props of the components from their types. */
import { dirname, resolve } from 'node:path';
import ts from 'typescript';

export interface PropData {
  name: string;
  type: string;
  required: boolean;
  defaultValue: string | null;
  text: string;
}

export interface ApiData {
  name: string;
  /** The element that receives the other props, such as `button`. */
  element: string | null;
  props: PropData[];
}

/** `string` and `string[]` → `string | string[]` */
function joinTypes(types: string[]) {
  const unique = [...new Set(types)];
  if (unique.length === 1) return unique[0]!;
  const all = unique.map((text) => (text.includes('=>') ? `(${text})` : text)).join(' | ');
  return all === 'false | true' || all === 'true | false' ? 'boolean' : all;
}

export function createApiReader(packageRoot: string) {
  let program: ts.Program | null = null;
  const sources = resolve(packageRoot, 'src');
  const entry = resolve(sources, 'index.ts');

  function getProgram() {
    if (program) return program;
    const path = resolve(packageRoot, 'tsconfig.json');
    const { config } = ts.readConfigFile(path, (file) => ts.sys.readFile(file)) as {
      config: unknown;
    };
    const { options } = ts.parseJsonConfigFileContent(config, ts.sys, dirname(path));
    program = ts.createProgram([entry], options);
    return program;
  }

  /** Every component and function that a folder exports, except the ones in `others`. The one called `first` comes first. */
  function read(folder: string, first: string, others: readonly string[]): ApiData[] {
    const current = getProgram();
    const checker = current.getTypeChecker();
    const module = checker.getSymbolAtLocation(current.getSourceFile(entry)!)!;
    const directory = `${resolve(sources, 'components', folder)}/`;
    const components = checker
      .getExportsOfModule(module)
      .map((item) => ({
        name: item.name,
        target: item.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(item) : item,
      }))
      .filter(
        ({ name, target }) =>
          !others.includes(name) &&
          target.flags & ts.SymbolFlags.Value &&
          target.valueDeclaration?.getSourceFile().fileName.startsWith(directory),
      )
      .sort((a, b) => Number(b.name === first) - Number(a.name === first));

    const isOurs = (declaration: ts.Declaration) =>
      declaration.getSourceFile().fileName.startsWith(sources);

    /** Follows what a type extends until it finds the native element. */
    function elementOf(node: ts.Node | undefined, seen = new Set<ts.Node>()): string | null {
      if (!node || seen.has(node)) return null;
      seen.add(node);
      const native = /ComponentPropsWithRef<\s*'(\w+)'/.exec(node.getText());
      if (native) return native[1]!;
      let found: string | null = null;
      const visit = (child: ts.Node) => {
        if (found) return;
        if (ts.isIdentifier(child)) {
          const symbol = checker.getSymbolAtLocation(child);
          const target =
            symbol && symbol.flags & ts.SymbolFlags.Alias
              ? checker.getAliasedSymbol(symbol)
              : symbol;
          const declaration = target?.declarations?.find(
            (item) =>
              isOurs(item) && (ts.isInterfaceDeclaration(item) || ts.isTypeAliasDeclaration(item)),
          );
          found = elementOf(declaration, seen);
        }
        ts.forEachChild(child, visit);
      };
      if (ts.isInterfaceDeclaration(node)) node.heritageClauses?.forEach(visit);
      else if (ts.isTypeAliasDeclaration(node)) visit(node.type);
      else visit(node);
      return found;
    }

    /** The options in the order that they were written. TypeScript gives them in the one that it found them. */
    function writtenOptions(node: ts.Node | undefined, seen = new Set<ts.Node>()): string[] {
      if (!node || seen.has(node)) return [];
      seen.add(node);
      if (ts.isLiteralTypeNode(node)) return [node.getText()];
      if (ts.isTypeReferenceNode(node)) {
        const symbol = checker.getSymbolAtLocation(node.typeName);
        const target =
          symbol && symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
        const alias = target?.declarations?.find(ts.isTypeAliasDeclaration);
        return writtenOptions(alias?.type, seen);
      }
      if (ts.isUnionTypeNode(node)) return node.types.flatMap((item) => writtenOptions(item, seen));
      return [];
    }

    function typeOf(symbol: ts.Symbol, declaration: ts.Declaration) {
      const type = checker.getNonNullableType(checker.getTypeOfSymbol(symbol));
      const node = ts.isPropertySignature(declaration) ? declaration.type : undefined;
      const options = type.isUnion() ? type.types : [];
      if (options.length > 0 && options.every((item) => item.isLiteral())) {
        const written = writtenOptions(node);
        return options
          .map((item) => (item.isStringLiteral() ? `'${item.value}'` : checker.typeToString(item)))
          .sort((a, b) => written.indexOf(a) - written.indexOf(b) || a.localeCompare(b))
          .join(' | ');
      }
      const text = (node?.getText() ?? checker.typeToString(type)).replace(/\s+/g, ' ');
      // Being optional already says it. In a function, it may be what the function returns.
      return text.includes('=>') ? text : text.replace(/ \| undefined\b/g, '');
    }

    return components.map(({ name, target }) => {
      const signature = checker.getTypeOfSymbol(target).getCallSignatures()[0];
      // A component gets everything in its props. A function, such as `toast()`, has the options at the end.
      const parameter = signature?.parameters.at(/^[A-Z]/.test(name) ? 0 : -1);
      const declaration = parameter?.valueDeclaration;
      if (!parameter || !declaration || !ts.isParameter(declaration)) {
        return { name, element: null, props: [] };
      }

      const defaults = new Map<string, string>();
      if (ts.isObjectBindingPattern(declaration.name)) {
        for (const item of declaration.name.elements) {
          if (item.initializer) {
            defaults.set((item.propertyName ?? item.name).getText(), item.initializer.getText());
          }
        }
      }

      const type = checker.getTypeOfSymbol(parameter);
      // A union has props that change together, such as `multiple` and `value`: all the types of each one.
      const shapes = type.isUnion() ? type.types : [type];
      const symbols = new Map<string, ts.Symbol[]>();
      for (const shape of shapes) {
        for (const item of checker.getPropertiesOfType(shape)) {
          symbols.set(item.name, [...(symbols.get(item.name) ?? []), item]);
        }
      }
      const entries = [...symbols.values()].flatMap((items) => {
        const own = items.flatMap((item) => item.declarations ?? []).find(isOurs);
        return own ? [{ items, own }] : [];
      });
      // As written, with the ones of the component before the ones that it inherits. TypeScript does not keep
      // the order through an `Omit`.
      const isInherited = ({ own }: { own: ts.Declaration }) =>
        Number(!own.getSourceFile().fileName.startsWith(directory));
      entries.sort(
        (a, b) =>
          isInherited(a) - isInherited(b) ||
          a.own.getSourceFile().fileName.localeCompare(b.own.getSourceFile().fileName) ||
          a.own.pos - b.own.pos,
      );
      const props = entries.flatMap(({ items, own }): PropData[] => {
        const types = items.flatMap((item) => {
          const text = typeOf(item, item.declarations?.find(isOurs) ?? own);
          // `never`: a prop that the component takes away, or that goes with another one.
          return text === 'never' || text === 'undefined' ? [] : [text];
        });
        if (types.length === 0) return [];
        const texts = items.map((item) =>
          ts.displayPartsToString(item.getDocumentationComment(checker)),
        );
        const name = items[0]!.name;
        return [
          {
            name,
            type: joinTypes(types),
            required:
              types.length === shapes.length &&
              items.every((item) => !(item.flags & ts.SymbolFlags.Optional)),
            defaultValue: defaults.get(name) ?? null,
            text: [...new Set(texts)].filter(Boolean).join('\n\n'),
          },
        ];
      });
      props.sort((a, b) => Number(b.required) - Number(a.required));
      return { name, element: elementOf(declaration.type), props };
    });
  }

  return {
    read,
    /** A source file changed: the next reading starts over. */
    reset: () => {
      program = null;
    },
  };
}
