import { createCssVariablesTheme, createHighlighter } from 'shiki';

const theme = createCssVariablesTheme({ name: 'azio', variablePrefix: '--code-' });
const highlighter = createHighlighter({
  themes: [theme],
  langs: ['tsx', 'ts', 'css', 'html', 'sh'],
});

/** The content of `<code>`. It runs when the site is built: the page gets only HTML. */
export async function highlight(code: string, lang: string) {
  const html = (await highlighter).codeToHtml(code, { lang, theme: 'azio' });
  return html.slice(html.indexOf('<code>') + '<code>'.length, html.lastIndexOf('</code>'));
}
