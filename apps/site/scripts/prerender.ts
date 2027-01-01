/** Writes each page of the site as an HTML file, ready to be read without JavaScript. */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

const dist = resolve(import.meta.dirname, '../dist');
const server = (await import(pathToFileURL(resolve(dist, '.server/server.js')).href)) as {
  paths: string[];
  render: (path: string) => Promise<{
    html: string;
    title: string;
    summary: string;
    hidden: boolean;
    frames: string[];
  }>;
};
const template = await readFile(resolve(dist, 'index.html'), 'utf8');
const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const errors: string[] = [];
// React only writes to the console that something is wrong with a page.
console.error = (...args: unknown[]) => errors.push(args.map(String).join(' '));

const queue = [...server.paths];
for (const path of queue) {
  const { html, title, summary, hidden, frames } = await server.render(path);
  queue.push(...frames);
  const head = [
    summary && `<meta name="description" content="${escape(summary)}" />`,
    hidden && '<meta name="robots" content="noindex" />',
  ]
    .filter(Boolean)
    .join('\n    ');
  const page = template
    .replace(/<title>.*<\/title>/, () => `<title>${escape(title)}</title>`)
    .replace('<!--head-->', () => head)
    .replace('<!--app-->', () => html);
  const file = resolve(dist, path === '/404/' ? '404.html' : `.${path}index.html`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, page);
}
await rm(resolve(dist, '.server'), { recursive: true });

if (errors.length > 0) {
  process.stderr.write(`${errors.join('\n')}\n`);
  process.exitCode = 1;
}
console.log(`${queue.length} pages.`);
