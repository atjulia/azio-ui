/**
 * `Button.examples.tsx?docs`: the code of the examples, already highlighted, and the props of the
 * component. Everything is ready when the site is built, and the page gets only the result.
 */
import { readdir, readFile } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { exampleTitles } from '../src/content.ts';
import { createApiReader } from './api.ts';
import type { ApiData } from './api.ts';
import { highlight } from './highlight.ts';
import { readExamples } from './examples.ts';

export interface ExampleDocs {
  /** Name of the function in the examples file. */
  name: string;
  title: string;
  text: string;
  code: string;
  html: string;
}

export interface ComponentDocs {
  examples: ExampleDocs[];
  api: ApiData[];
}

const QUERY = '?docs';
const EXTENSION = '.examples.tsx';

/** `Quando não usar: em formulários.`, under this same title → `Em formulários.` */
function withoutTitle(text: string, title: string) {
  const prefix = `${title}: `;
  if (!text.startsWith(prefix)) return text;
  const rest = text.slice(prefix.length);
  return rest[0]!.toUpperCase() + rest.slice(1);
}

export function docs(): Plugin {
  const api = createApiReader(resolve(import.meta.dirname, '../../../packages/react'));

  return {
    name: 'azio-docs',
    async load(id) {
      if (!id.endsWith(QUERY)) return null;
      const file = id.slice(0, -QUERY.length);
      this.addWatchFile(file);
      const component = basename(file, EXTENSION);
      // A folder may have more than one page, such as `SortableList` and `SortableListGroup`.
      const others = (await readdir(dirname(file)))
        .filter((name) => name.endsWith(EXTENSION))
        .map((name) => basename(name, EXTENSION))
        .filter((name) => name !== component);
      const found = await readExamples(file, await readFile(file, 'utf8'));
      const result: ComponentDocs = {
        api: api.read(basename(dirname(file)), component, others),
        examples: await Promise.all(
          found.map(async ({ name, text, code }) => {
            const title = exampleTitles[`${component}.${name}`] ?? exampleTitles[name];
            if (!title) throw new Error(`${component}: give "${name}" a title in src/content.ts.`);
            return {
              name,
              title,
              text: withoutTitle(text, title),
              code,
              html: await highlight(code, 'tsx'),
            };
          }),
        ),
      };
      return `export default ${JSON.stringify(result)};`;
    },
    handleHotUpdate({ file }) {
      if (file.includes('/packages/react/src/')) api.reset();
    },
  };
}
