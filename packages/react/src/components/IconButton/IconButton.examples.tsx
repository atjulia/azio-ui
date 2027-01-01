import { Pencil, Trash2, X } from 'lucide-react';
import { Button } from '../Button/Button.js';
import { IconButton } from './IconButton.js';

export function Default() {
  return (
    <IconButton label="Fechar">
      <X />
    </IconButton>
  );
}

export function Variants() {
  return (
    <div style={{ display: 'flex', gap: 'var(--azio-space-2)' }}>
      <IconButton label="Editar">
        <Pencil />
      </IconButton>
      <IconButton label="Editar" variant="secondary">
        <Pencil />
      </IconButton>
      <IconButton label="Editar" variant="primary">
        <Pencil />
      </IconButton>
      <IconButton label="Excluir" variant="danger">
        <Trash2 />
      </IconButton>
    </div>
  );
}

export function Sizes() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--azio-space-2)' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <IconButton key={size} label="Fechar" size={size} variant="secondary">
          <X />
        </IconButton>
      ))}
    </div>
  );
}

/** Quando não usar: se o ícone sozinho deixa dúvida, prefira um `Button` com texto. */
export function WhenNotToUse() {
  return (
    <Button variant="secondary">
      <Pencil />
      Renomear projeto
    </Button>
  );
}
