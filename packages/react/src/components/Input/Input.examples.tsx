import { Button } from '../Button/Button.js';
import { Input } from './Input.js';

/** Use dentro de um `Field` com `Label`. Sozinho, passe `aria-label`. */
export function Default() {
  return <Input aria-label="Nome" placeholder="Digite seu nome" />;
}

export function Invalid() {
  return (
    <Input aria-label="Nome" placeholder="Digite seu nome" invalid defaultValue="valor inválido" />
  );
}

export function Disabled() {
  return <Input aria-label="Nome" placeholder="Digite seu nome" disabled />;
}

/** Mesmas alturas do Button: compõem na mesma linha. */
export function SizesWithButton() {
  return (
    <div style={{ display: 'grid', gap: 'var(--azio-space-3)', inlineSize: '24rem' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} style={{ display: 'flex', gap: 'var(--azio-space-2)' }}>
          <Input size={size} aria-label={`Busca ${size}`} placeholder="Buscar" />
          <Button size={size} variant="secondary">
            Buscar
          </Button>
        </div>
      ))}
    </div>
  );
}
