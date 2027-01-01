import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import process from 'node:process';
import mdx from '@mdx-js/rollup';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import { docs } from './plugins/docs.ts';
import { readHeadings, rehypeGuide } from './plugins/guides.ts';

const packages = resolve(import.meta.dirname, '../../packages');

const headings: Plugin = {
  name: 'azio-headings',
  enforce: 'pre',
  async load(id) {
    if (!id.endsWith('?headings')) return null;
    const file = id.slice(0, -'?headings'.length);
    this.addWatchFile(file);
    return `export default ${JSON.stringify(readHeadings(await readFile(file, 'utf8')))};`;
  },
};

const guide = mdx({
  rehypePlugins: [rehypeGuide],
  providerImportSource: resolve(import.meta.dirname, 'src/parts/mdx.tsx'),
});

export default defineConfig(({ isPreview }) => ({
  // On GitHub Pages, the site is under the name of the repository.
  base: process.env['SITE_BASE'] ?? '/',
  // In development, `index.html` answers for every page. What was built has a file for each one.
  appType: isPreview ? 'mpa' : 'spa',
  plugins: [
    docs(),
    headings,
    {
      ...guide,
      enforce: 'pre',
      // It ignores the query, and would also take what the plugin above has already answered.
      transform(source, id) {
        return id.endsWith('?headings') ? null : guide.transform.call(this, source, id);
      },
    } as Plugin,
    react({ include: /\.(mdx|tsx?)$/ }),
  ],
  resolve: {
    dedupe: ['react', 'react-dom', 'lucide-react'],
    alias: [
      // From the source, as the examples: changes show up right away, and there is a single copy.
      { find: /^@azio-ui\/react$/, replacement: resolve(packages, 'react/src/index.ts') },
      { find: /^@azio-ui\/tokens$/, replacement: resolve(packages, 'tokens/src/index.ts') },
      {
        find: '@azio-ui/tokens/tokens.css',
        replacement: resolve(packages, 'tokens/dist/tokens.css'),
      },
      {
        find: 'storybook/test',
        replacement: resolve(import.meta.dirname, 'src/parts/storybook-test.ts'),
      },
    ],
  },
  server: { port: 4321, strictPort: true },
  preview: { port: 4322, strictPort: true },
  // One file: the page comes ready from the server, and no style can arrive after it.
  build: { cssCodeSplit: false, chunkSizeWarningLimit: 700 },
}));
