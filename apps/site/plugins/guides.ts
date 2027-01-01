/** Headings with an address, and code already highlighted, in the guides (`*.mdx`). */
import { highlight } from './highlight.ts';

/** The part of the HTML tree that matters here. */
interface Node {
  type: string;
  tagName?: string;
  name?: string;
  value?: string;
  properties?: Record<string, unknown>;
  attributes?: unknown[];
  children?: Node[];
}

const textOf = (node: Node): string => node.value ?? (node.children ?? []).map(textOf).join('');

/** `Cores da marca` → `cores-da-marca` */
export const headingId = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .toLowerCase();

export function rehypeGuide() {
  return async (tree: Node) => {
    const pending: Promise<void>[] = [];
    const visit = (node: Node) => {
      if (/^h[23]$/.test(node.tagName ?? '')) {
        node.properties = { ...node.properties, id: headingId(textOf(node)) };
      }
      const code = node.tagName === 'pre' ? node.children?.[0] : undefined;
      if (code) {
        const classes = code.properties?.['className'] as string[] | undefined;
        const lang = classes?.[0]?.replace('language-', '') ?? 'tsx';
        const source = textOf(code).trimEnd();
        pending.push(
          highlight(source, lang).then((html) => {
            node.type = 'mdxJsxFlowElement';
            node.name = 'CodeBlock';
            node.attributes = [
              { type: 'mdxJsxAttribute', name: 'code', value: source },
              { type: 'mdxJsxAttribute', name: 'html', value: html },
            ];
            node.children = [];
          }),
        );
        return;
      }
      node.children?.forEach(visit);
    };
    visit(tree);
    await Promise.all(pending);
  };
}

/** `Themes.mdx?headings`: what goes in "Nesta página". */
export function readHeadings(source: string) {
  return [...source.replace(/```[\s\S]*?```/g, '').matchAll(/^(##) (.+)$/gm)].map(([, , text]) => {
    const title = text!.replace(/[`*]/g, '');
    return { id: headingId(title), title };
  });
}
