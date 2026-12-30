import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Separator } from './Separator.js';

it('fills the width, or the height of a row, with a line of 1px', () => {
  render(
    <>
      <div style={{ inlineSize: 200 }}>
        <Separator data-testid="horizontal" />
        <Separator data-testid="text">or</Separator>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', blockSize: 40 }}>
        <span>A</span>
        <Separator orientation="vertical" data-testid="vertical" />
        <span>B</span>
      </div>
    </>,
  );
  const box = (id: string) => screen.getByTestId(id).getBoundingClientRect();
  expect(box('horizontal')).toMatchObject({ width: 200, height: 1 });
  expect(box('vertical')).toMatchObject({ width: 1, height: 40 });

  const text = screen.getByTestId('text');
  const line = (side: '::before' | '::after') => parseFloat(getComputedStyle(text, side).width);
  expect(line('::before')).toBeGreaterThan(70);
  expect(Math.abs(line('::before') - line('::after'))).toBeLessThanOrEqual(1);
});
