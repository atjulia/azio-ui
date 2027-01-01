import { Megaphone, Rocket } from 'lucide-react';
import { IconTile } from './IconTile.js';

export function Default() {
  return (
    <IconTile>
      <Rocket />
    </IconTile>
  );
}

export function Colors() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--azio-space-2)' }}>
      {(['blue', 'cyan', 'teal', 'green', 'orange', 'pink', 'purple'] as const).map((color) => (
        <IconTile key={color} color={color}>
          <Rocket />
        </IconTile>
      ))}
    </div>
  );
}

/** Quando não usar: sozinho, ele não informa nada. Ponha sempre o texto ao lado. */
export function WhenNotToUse() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--azio-space-3)' }}>
      <IconTile color="orange">
        <Megaphone />
      </IconTile>
      Marketing
    </div>
  );
}
