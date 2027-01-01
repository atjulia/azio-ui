import { X } from 'lucide-react';
import { useState } from 'react';
import { Button } from './Button.js';

export function Primary() {
  return <Button variant="primary">Salvar alterações</Button>;
}

export function Secondary() {
  return <Button variant="secondary">Salvar alterações</Button>;
}

export function Ghost() {
  return <Button variant="ghost">Salvar alterações</Button>;
}

export function Danger() {
  return <Button variant="danger">Excluir projeto</Button>;
}

export function Sizes() {
  return (
    <div style={{ display: 'flex', gap: 'var(--azio-space-3)', alignItems: 'center' }}>
      <Button size="sm">Pequeno</Button>
      <Button size="md">Médio</Button>
      <Button size="lg">Grande</Button>
    </div>
  );
}

export function Disabled() {
  return (
    <div style={{ display: 'flex', gap: 'var(--azio-space-3)' }}>
      <Button variant="primary" disabled>
        Salvar alterações
      </Button>
      <Button variant="secondary" disabled>
        Salvar alterações
      </Button>
      <Button variant="ghost" disabled>
        Salvar alterações
      </Button>
      <Button variant="danger" disabled>
        Salvar alterações
      </Button>
    </div>
  );
}

export function Loading() {
  return (
    <div style={{ display: 'flex', gap: 'var(--azio-space-3)' }}>
      <Button variant="primary" loading>
        Salvar alterações
      </Button>
      <Button variant="secondary" loading>
        Salvar alterações
      </Button>
      <Button variant="ghost" loading>
        Salvar alterações
      </Button>
      <Button variant="danger" loading>
        Salvar alterações
      </Button>
    </div>
  );
}

/** O foco continua no botão, e o resultado é anunciado em um `role="status"`. */
export function LoadingOnClick() {
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle');
  return (
    <div style={{ display: 'flex', gap: 'var(--azio-space-3)', alignItems: 'center' }}>
      <Button
        loading={state === 'saving'}
        onClick={() => {
          setState('saving');
          setTimeout(() => setState('saved'), 2000);
        }}
      >
        Salvar alterações
      </Button>
      <span role="status">{state === 'saved' && 'Alterações salvas.'}</span>
    </div>
  );
}

/** Botões só com ícone precisam de `aria-label`: sem texto, não há nome acessível. */
export function IconOnly() {
  return (
    <Button variant="ghost" aria-label="Fechar">
      <X />
    </Button>
  );
}
