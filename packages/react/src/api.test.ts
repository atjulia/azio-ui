import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';

/**
 * Everything the package exports, types included. A name that disappears breaks whoever uses it: if
 * it is on purpose, update with `pnpm test -u` and write a changeset.
 */
it('the public API has not changed by accident', () => {
  const source = readFileSync(resolve(import.meta.dirname, 'index.ts'), 'utf8');
  // `export *` would hide names from this list.
  expect(source).not.toMatch(/export \*/);
  const names = Array.from(source.matchAll(/export (type )?\{([^}]*)\}/g), ([, type, list]) =>
    list!
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean)
      .map((name) => `${type ?? ''}${name}`),
  ).flat();
  expect(names.sort()).toMatchSnapshot();
});
