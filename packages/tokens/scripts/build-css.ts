/**
 * Gera `dist/tokens.css` a partir da fonte da verdade em `src/`.
 *
 * - Primitivos ficam em `:root`.
 * - O tema claro é o padrão; o escuro vale com `data-theme="dark"` ou, sem atributo,
 *   quando o sistema prefere escuro.
 * - `data-theme` pode ser aplicado em qualquer elemento, não só na raiz: o tema vale
 *   para a subárvore.
 * - Tudo fica na camada `azio.tokens`, para que estilos do consumidor sempre vençam.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cssDeclarations } from '../src/css.ts';
import { primitives } from '../src/primitives.ts';
import { themes } from '../src/semantic.ts';

const outFile = resolve(dirname(fileURLToPath(import.meta.url)), '../dist/tokens.css');

const indent = (text: string, depth: number) =>
  text
    .split('\n')
    .map((line) => '  '.repeat(depth) + line)
    .join('\n');

const lightBlock = `color-scheme: light;\n${cssDeclarations(themes.light, '')}`;
const darkBlock = `color-scheme: dark;\n${cssDeclarations(themes.dark, '')}`;

const css = `/* Gerado por @azio-ui/tokens — não edite à mão. */
@layer azio.tokens {
  :root {
${indent(cssDeclarations(primitives, ''), 2)}
  }

  :root,
  [data-theme='light'] {
${indent(lightBlock, 2)}
  }

  [data-theme='dark'] {
${indent(darkBlock, 2)}
  }

  @media (prefers-color-scheme: dark) {
    :root:not([data-theme='light']) {
${indent(darkBlock, 3)}
    }
  }
}
`;

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, css);
console.log(`tokens.css gerado em ${outFile}`);
