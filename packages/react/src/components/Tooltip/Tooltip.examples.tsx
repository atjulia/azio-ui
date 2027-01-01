import { X } from 'lucide-react';
import { Button } from '../Button/Button.js';
import { Kbd } from '../Kbd/Kbd.js';
import { Tooltip } from './Tooltip.js';

export function Default() {
  return (
    <Tooltip content="Todos com o link poderão ver.">
      <Button variant="secondary">Compartilhar</Button>
    </Tooltip>
  );
}

/** Em botões só com ícone, o tooltip é o nome acessível: não precisa de `aria-label`. */
export function IconButton() {
  return (
    <Tooltip content="Fechar" type="label">
      <Button variant="ghost">
        <X />
      </Button>
    </Tooltip>
  );
}

/** O atalho de teclado da ação. Quem cria o atalho é a aplicação. */
export function WithShortcut() {
  return (
    <Tooltip
      content={
        <>
          Salvar rascunho <Kbd>⌘S</Kbd>
        </>
      }
    >
      <Button variant="secondary">Salvar</Button>
    </Tooltip>
  );
}

/** Depois do primeiro, os vizinhos abrem sem espera. */
export function Sides() {
  return (
    <div style={{ display: 'flex', gap: 'var(--azio-space-3)' }}>
      {(['top', 'bottom', 'start', 'end'] as const).map((side) => (
        <Tooltip key={side} side={side} content={`Aparece em ${side}`}>
          <Button variant="secondary">{side}</Button>
        </Tooltip>
      ))}
    </div>
  );
}
