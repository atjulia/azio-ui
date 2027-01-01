import { UserRound } from 'lucide-react';
import { IconTile } from '../IconTile/IconTile.js';
import { Avatar } from './Avatar.js';

/** Sem imagem, ou se ela falhar, aparecem as iniciais. */
export function Default() {
  return <Avatar name="Ana Souza" />;
}

export function Sizes() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--azio-space-3)' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Avatar key={size} name="Ana Souza" size={size} />
      ))}
    </div>
  );
}

export function Colors() {
  return (
    <div style={{ display: 'flex', gap: 'var(--azio-space-2)' }}>
      {(['blue', 'cyan', 'teal', 'green', 'orange', 'pink', 'purple'] as const).map((color) => (
        <Avatar key={color} name="Ana Souza" color={color} />
      ))}
    </div>
  );
}

/** Quando não usar: para um assunto, e não uma pessoa ou empresa, use `IconTile`. */
export function WhenNotToUse() {
  return (
    <IconTile color="blue">
      <UserRound />
    </IconTile>
  );
}
