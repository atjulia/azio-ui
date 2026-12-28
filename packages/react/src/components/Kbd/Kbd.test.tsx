import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Kbd } from './Kbd.js';

it('Kbd uses the native element and forwards className and attributes', () => {
  render(
    <Kbd className="mine" title="x">
      ⌘K
    </Kbd>,
  );
  const key = screen.getByText('⌘K');
  expect(key.tagName).toBe('KBD');
  expect(key).toHaveClass('azio-kbd', 'mine');
  expect(key).toHaveAttribute('title', 'x');
});
