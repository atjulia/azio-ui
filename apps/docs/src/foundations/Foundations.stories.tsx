import { cssValue, cssVarName, flatten, primitives, themes } from '@azio-ui/tokens';
import type { FlatToken, TokenGroup } from '@azio-ui/tokens';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties, ReactNode } from 'react';

const meta = {
  title: 'Foundations/Tokens',
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const mono: CSSProperties = {
  fontFamily: 'var(--azio-font-family-mono)',
  fontSize: 'var(--azio-font-size-xs)',
};
const subtle: CSSProperties = { ...mono, color: 'var(--azio-color-text-subtle)' };

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ marginBlockEnd: 'var(--azio-space-8)' }}>
      <h2 style={{ fontSize: 'var(--azio-font-size-lg)', marginBlock: '0 var(--azio-space-3)' }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function TokenTable({
  tokens,
  preview,
}: {
  tokens: FlatToken[];
  preview: (cssVar: string) => ReactNode;
}) {
  return (
    <table style={{ borderCollapse: 'collapse', width: '100%' }}>
      <thead>
        <tr style={{ textAlign: 'start', ...subtle }}>
          <th scope="col" style={{ paddingBlock: 'var(--azio-space-2)', textAlign: 'start' }}>
            Amostra
          </th>
          <th scope="col" style={{ textAlign: 'start' }}>
            CSS var
          </th>
          <th scope="col" style={{ textAlign: 'start' }}>
            Valor
          </th>
        </tr>
      </thead>
      <tbody>
        {tokens.map(({ path, token }) => {
          const name = cssVarName(path);
          return (
            <tr key={name} style={{ borderBlockStart: '1px solid var(--azio-color-border)' }}>
              <td style={{ paddingBlock: 'var(--azio-space-2)', width: '8rem' }}>
                {preview(`var(${name})`)}
              </td>
              <td style={mono}>{name}</td>
              <td style={subtle}>{cssValue(token)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

const swatch = (color: string) => (
  <div
    style={{
      inlineSize: '3rem',
      blockSize: '2rem',
      borderRadius: 'var(--azio-radius-sm)',
      background: color,
      border: '1px solid var(--azio-color-border)',
    }}
  />
);

const group = (tree: TokenGroup, key: string) => flatten(tree[key] as TokenGroup, [key]);

/** Paleta bruta. Componentes nunca usam estes tokens diretamente. */
export const PrimitiveColors: Story = {
  name: 'Cores primitivas',
  render: () => {
    const families = Object.keys(primitives.color) as Array<keyof typeof primitives.color>;
    return (
      <>
        {families.map((family) => (
          <Section key={family} title={family}>
            <TokenTable
              tokens={flatten({ [family]: primitives.color[family] }, ['color'])}
              preview={swatch}
            />
          </Section>
        ))}
      </>
    );
  },
};

/** Cores por intenção. Troque o tema na barra superior para ver os valores mudarem. */
export const SemanticColors: Story = {
  name: 'Cores semânticas',
  render: () => {
    const color = themes.light.color;
    return (
      <>
        {(Object.keys(color) as Array<keyof typeof color>).map((role) => (
          <Section key={role} title={role}>
            <TokenTable tokens={flatten(color[role], ['color', role])} preview={swatch} />
          </Section>
        ))}
      </>
    );
  },
};

export const Spacing: Story = {
  name: 'Espaçamento',
  render: () => (
    <TokenTable
      tokens={group(primitives, 'space')}
      preview={(value) => (
        <div
          style={{
            inlineSize: value,
            blockSize: '1rem',
            background: 'var(--azio-color-bg-action)',
          }}
        />
      )}
    />
  ),
};

export const Radius: Story = {
  name: 'Raio de borda',
  render: () => (
    <TokenTable
      tokens={group(primitives, 'radius')}
      preview={(value) => (
        <div
          style={{
            inlineSize: '3rem',
            blockSize: '3rem',
            borderRadius: value,
            background: 'var(--azio-color-bg-subtle)',
            border: '1px solid var(--azio-color-border-strong)',
          }}
        />
      )}
    />
  ),
};

/** Só para o que flutua sobre a página: Menu, lista do Select e Toast. Troque o tema para comparar. */
export const Elevation: Story = {
  name: 'Elevação',
  render: () => (
    <TokenTable
      tokens={flatten(themes.light.shadow, ['shadow'])}
      preview={(value) => (
        <div
          style={{
            inlineSize: '3rem',
            blockSize: '3rem',
            marginBlockEnd: 'var(--azio-space-4)',
            borderRadius: 'var(--azio-radius-md)',
            background: 'var(--azio-color-bg-floating)',
            border: '1px solid var(--azio-color-border-floating)',
            boxShadow: value,
          }}
        />
      )}
    />
  ),
};

export const Typography: Story = {
  name: 'Tipografia',
  render: () => {
    const font = primitives.font;
    return (
      <>
        <Section title="Tamanho">
          <TokenTable
            tokens={flatten(font.size, ['font', 'size'])}
            preview={(value) => <span style={{ fontSize: value }}>Azio</span>}
          />
        </Section>
        <Section title="Peso">
          <TokenTable
            tokens={flatten(font.weight, ['font', 'weight'])}
            preview={(value) => <span style={{ fontWeight: value }}>Azio</span>}
          />
        </Section>
      </>
    );
  },
};
