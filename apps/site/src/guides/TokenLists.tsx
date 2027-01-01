import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from '@azio-ui/react';
import { cssValue, cssVarName, flatten, primitives, themes } from '@azio-ui/tokens';
import type { FlatToken } from '@azio-ui/tokens';
import type { CSSProperties, ReactNode } from 'react';

/** `var(--azio-color-blue-500)` → `blue-500` */
const shortValue = (token: FlatToken['token']) =>
  cssValue(token).replace(/^var\(--azio-(?:color-)?(.+)\)$/, '$1');

function TokenTable({
  caption,
  tokens,
  sample,
  columns,
}: {
  caption: string;
  tokens: FlatToken[];
  sample: (value: string) => ReactNode;
  columns: { title: string; value: (token: FlatToken) => string }[];
}) {
  return (
    <Table variant="outline" size="sm" caption={caption}>
      <TableHeader>
        <TableRow>
          <TableHeaderCell>Amostra</TableHeaderCell>
          <TableHeaderCell>Variável</TableHeaderCell>
          {columns.map(({ title }) => (
            <TableHeaderCell key={title}>{title}</TableHeaderCell>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {tokens.map((item) => {
          const name = cssVarName(item.path);
          return (
            <TableRow key={name}>
              <TableCell>{sample(`var(${name})`)}</TableCell>
              <TableHeaderCell scope="row">
                <code className="token">{name}</code>
              </TableHeaderCell>
              {columns.map(({ title, value }) => (
                <TableCell key={title}>
                  <code className="token">{value(item)}</code>
                </TableCell>
              ))}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

const swatch = (style: CSSProperties) => <span className="swatch" style={style} />;
const value = { title: 'Valor', value: ({ token }: FlatToken) => shortValue(token) };

const darkValues = new Map(
  flatten(themes.dark.color, ['color']).map(({ path, token }) => [path.join('.'), token]),
);

const colorNames = { bg: 'Fundos', text: 'Textos', border: 'Bordas' } as const;

export function ColorTokens() {
  return (Object.keys(colorNames) as (keyof typeof colorNames)[]).map((role) => (
    <TokenTable
      key={role}
      caption={colorNames[role]}
      tokens={flatten(themes.light.color[role], ['color', role])}
      sample={(color) => swatch({ background: color })}
      columns={[
        { title: 'Claro', value: ({ token }) => shortValue(token) },
        { title: 'Escuro', value: ({ path }) => shortValue(darkValues.get(path.join('.'))!) },
      ]}
    />
  ));
}

export function Spaces() {
  return (
    <TokenTable
      caption="Espaços"
      tokens={flatten(primitives.space, ['space'])}
      sample={(size) => <span className="bar" style={{ inlineSize: size }} />}
      columns={[value]}
    />
  );
}

export function Radii() {
  return (
    <TokenTable
      caption="Raios"
      tokens={flatten(primitives.radius, ['radius'])}
      sample={(radius) => swatch({ borderRadius: radius, blockSize: '3rem' })}
      columns={[value]}
    />
  );
}

export function Shadows() {
  return (
    <TokenTable
      caption="Sombras"
      tokens={flatten(themes.light.shadow, ['shadow'])}
      sample={(shadow) =>
        swatch({
          boxShadow: shadow,
          blockSize: '3rem',
          marginBlock: 'var(--azio-space-2) var(--azio-space-4)',
          background: 'var(--azio-color-bg-floating)',
        })
      }
      columns={[]}
    />
  );
}

export function FontTokens() {
  const { font } = primitives;
  return (
    <>
      <TokenTable
        caption="Tamanhos"
        tokens={flatten(font.size, ['font', 'size'])}
        sample={(size) => <span style={{ fontSize: size }}>Azio</span>}
        columns={[value]}
      />
      <TokenTable
        caption="Pesos"
        tokens={flatten(font.weight, ['font', 'weight'])}
        sample={(weight) => <span style={{ fontWeight: weight }}>Azio</span>}
        columns={[value]}
      />
    </>
  );
}

export function Palette() {
  return (
    <TokenTable
      caption="Paleta"
      tokens={flatten(primitives.color, ['color'])}
      sample={(color) => swatch({ background: color })}
      columns={[value]}
    />
  );
}
