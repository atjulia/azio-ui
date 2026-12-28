/**
 * Uses the packages the way someone who installs them does: from the `.tgz`, outside the monorepo.
 * Run `pnpm build` first.
 */
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const app = mkdtempSync(join(tmpdir(), 'azio-consumer-'));
const modules = join(app, 'node_modules');
const run = (command, args, cwd = app) =>
  execFileSync(command, args, { cwd, stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8' });

const consumer = `
import { createThemeCss } from '@azio-ui/tokens';
import { Button, Card, ProgressBar } from '@azio-ui/react';
import type { ButtonProps } from '@azio-ui/react';

const props: ButtonProps = { variant: 'danger' };
// @ts-expect-error A variant that does not exist: the types got here.
export const wrong = <Button variant="nope" />;
export const css: string = createThemeCss({ action: '#7c3aed' });
export const page = (
  <Card color="blue">
    <Button {...props}>Delete</Button>
    <ProgressBar label="Storage" value={1} max={2} valueText="1 of 2" />
  </Card>
);
`;

const server = `
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { Button } from '@azio-ui/react';
import { createThemeCss } from '@azio-ui/tokens';

if (!renderToString(createElement(Button, null, 'Save')).includes('azio-button')) throw new Error('Button');
if (!createThemeCss({ action: '#7c3aed' }).includes('--azio-')) throw new Error('createThemeCss');
import.meta.resolve('@azio-ui/react/styles.css');
import.meta.resolve('@azio-ui/tokens/tokens.css');
`;

try {
  for (const name of ['tokens', 'react']) {
    const tgz = join(app, `${name}.tgz`);
    const target = join(modules, '@azio-ui', name);
    run('pnpm', ['pack', '--out', tgz], join(root, 'packages', name));
    mkdirSync(target, { recursive: true });
    run('tar', ['-xzf', tgz, '-C', target, '--strip-components=1']);

    const manifest = readFileSync(join(target, 'package.json'), 'utf8');
    if (manifest.includes('workspace:')) throw new Error(`${name}: "workspace:" in package.json`);
    const css = join(target, 'dist', name === 'react' ? 'styles.css' : 'tokens.css');
    if (!existsSync(css)) throw new Error(`${name}: missing ${css}`);
  }

  // The rest comes from the monorepo, so that the check needs no network.
  mkdirSync(join(modules, '@types'));
  for (const name of ['react', 'react-dom', '@types/react'])
    symlinkSync(join(root, 'packages/react/node_modules', name), join(modules, name));

  writeFileSync(join(app, 'package.json'), '{ "type": "module" }');
  writeFileSync(join(app, 'app.tsx'), consumer);
  writeFileSync(join(app, 'server.js'), server);

  const tsc = join(root, 'node_modules/typescript/bin/tsc');
  for (const [module, resolution] of [
    ['esnext', 'bundler'],
    ['nodenext', 'nodenext'],
  ]) {
    writeFileSync(
      join(app, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          strict: true,
          noEmit: true,
          skipLibCheck: false,
          target: 'es2022',
          lib: ['es2023', 'dom', 'dom.iterable'],
          jsx: 'react-jsx',
          types: [],
          module,
          moduleResolution: resolution,
        },
        files: ['app.tsx'],
      }),
    );
    try {
      run(process.execPath, [tsc, '-p', app]);
    } catch (error) {
      throw new Error(`Types (${resolution}):\n${error.stdout}`, { cause: error });
    }
  }
  run(process.execPath, ['server.js']);
  console.log('Packages: contents, types and server rendering ok.');
} finally {
  rmSync(app, { recursive: true, force: true });
}
