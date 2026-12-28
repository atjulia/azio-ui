/**
 * TypeScript keeps `import './Card.css'` in the declarations, but those files are not in the package:
 * whoever checks libraries (`skipLibCheck: false`) would get an error for each one.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const dist = resolve(import.meta.dirname, '../dist');

for (const file of readdirSync(dist, { recursive: true, encoding: 'utf8' })) {
  if (!file.endsWith('.d.ts')) continue;
  const path = join(dist, file);
  const source = readFileSync(path, 'utf8');
  const clean = source.replace(/^import ['"][^'"]+\.css['"];\r?\n/gm, '');
  if (clean !== source) writeFileSync(path, clean);
}
