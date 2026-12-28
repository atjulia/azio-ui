import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { IconTile } from './IconTile.js';

it('IconTile is decorative, and takes color, className and attributes', () => {
  const { container } = render(<IconTile color="blue" className="mine" title="x" />);
  const tile = container.firstElementChild!;
  expect(tile).toHaveClass('azio-icon-tile', 'mine');
  expect(tile).toHaveAttribute('aria-hidden', 'true');
  expect(tile).toHaveAttribute('data-color', 'blue');
  expect(tile).toHaveAttribute('title', 'x');
});
