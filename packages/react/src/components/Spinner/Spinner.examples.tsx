import { Spinner } from './Spinner.js';

export function Default() {
  return <Spinner label="Carregando pedidos" />;
}

/** Com texto visível, o Spinner é decorativo. */
export function WithText() {
  return (
    <div
      role="status"
      style={{ display: 'flex', alignItems: 'center', gap: 'var(--azio-space-2)' }}
    >
      <Spinner />
      Carregando pedidos…
    </div>
  );
}

/** O tamanho acompanha o `font-size`. */
export function Sizes() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--azio-space-4)' }}>
      <Spinner label="Pequeno" style={{ fontSize: 'var(--azio-font-size-xs)' }} />
      <Spinner label="Médio" style={{ fontSize: 'var(--azio-font-size-md)' }} />
      <Spinner label="Grande" style={{ fontSize: 'var(--azio-space-8)' }} />
    </div>
  );
}
