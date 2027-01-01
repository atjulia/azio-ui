import { Kbd } from './Kbd.js';

export function Default() {
  return <Kbd>⌘K</Kbd>;
}

/** Quando não usar: como único jeito de contar que uma ação existe. O atalho só acompanha a ação. */
export function WhenNotToUse() {
  return (
    <span>
      Buscar <Kbd>⌘K</Kbd>
    </span>
  );
}
