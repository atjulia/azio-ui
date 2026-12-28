import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Skeleton } from './Skeleton.js';

it('Skeleton is ignored by the screen reader, and takes shape, className and style', () => {
  const { container } = render(
    <Skeleton shape="circle" className="mine" style={{ inlineSize: 32 }} />,
  );
  const skeleton = container.firstElementChild!;
  expect(skeleton).toHaveClass('azio-skeleton', 'mine');
  expect(skeleton).toHaveAttribute('aria-hidden', 'true');
  expect(skeleton).toHaveAttribute('data-shape', 'circle');
  expect(skeleton).toHaveStyle({ inlineSize: '32px' });
});
