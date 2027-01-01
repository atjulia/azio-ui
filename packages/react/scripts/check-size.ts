/**
 * What a component adds to an application, minified and compressed, without React. Run `pnpm build` first.
 * Went over the limit for a good reason? Raise it in the same commit, so that the growth is a decision.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';
import type { Rollup } from 'vite';

const root = resolve(import.meta.dirname, '..');
const ENTRY = 'virtual:entry';

/** Limits in bytes, about 10% above the size when they were set. */
const limits: Record<string, number> = {
  // The smallest one: it grows a lot if importing one component starts to bring the others.
  Button: 750,
  Select: 760,
  Drawer: 2250,
  CommandPalette: 3100,
  Toaster: 3450,
  Kanban: 5150,
  'SortableList, SortableListRow': 6000,
  'SortableListGroup, SortableListRow': 6000,
  DatePicker: 6750,
  Combobox: 6500,
  NumberInput: 3000,
  DonutChart: 1750,
  ColorPicker: 5000,
  '*': 40000,
  'styles.css': 21600,
};

async function bundle(name: string) {
  const code =
    name === '*'
      ? `export * from '${root}/dist/index.js';`
      : `export { ${name} } from '${root}/dist/index.js';`;
  const result = (await build({
    configFile: false,
    logLevel: 'error',
    root,
    // As in the application: without the warnings for who develops.
    define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [
      {
        name: 'entry',
        // Vite turns the entry into a path.
        resolveId: (id) => (id.endsWith(ENTRY) ? ENTRY : null),
        load: (id) => (id === ENTRY ? code : null),
      },
    ],
    build: {
      write: false,
      minify: true,
      lib: { entry: ENTRY, formats: ['es'], fileName: 'entry' },
      rollupOptions: { external: [/^react($|\/)/, /^react-dom($|\/)/] },
    },
  })) as Rollup.RollupOutput[];
  return result[0]!.output[0].code;
}

const sizes = await Promise.all(
  Object.entries(limits).map(async ([name, limit]) => {
    const content = name.endsWith('.css')
      ? readFileSync(resolve(root, 'dist', name))
      : await bundle(name);
    return { name, size: gzipSync(content).length, limit };
  }),
);

for (const { name, size, limit } of sizes) {
  const mark = size > limit ? '✗' : '✓';
  console.log(`${mark} ${name.padEnd(16)} ${String(size).padStart(6)} of ${limit} bytes`);
}
if (sizes.some(({ size, limit }) => size > limit)) {
  console.error('Over the size limit: see packages/react/scripts/check-size.ts.');
  process.exitCode = 1;
}
