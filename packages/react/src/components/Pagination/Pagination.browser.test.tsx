import { render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { Pagination } from './Pagination.js';

afterEach(async () => {
  await page.viewport(800, 500);
});

const example = (current: number, pageCount: number) => (
  <Pagination
    label="Pages"
    page={current}
    pageCount={pageCount}
    onPageChange={() => {}}
    previousLabel="Previous"
    nextLabel="Next"
    getPageLabel={(number) => `Page ${number}`}
  />
);

const buttons = () => screen.getAllByRole('button').map((button) => button.getBoundingClientRect());

it('on a small screen, it is a single line even inside a card, and the arrows keep their names', async () => {
  await page.viewport(320, 500);
  render(<div style={{ inlineSize: 246 }}>{example(500, 1000)}</div>);
  await expect.poll(() => buttons()).toHaveLength(5);
  expect(new Set(buttons().map((rect) => Math.round(rect.top))).size).toBe(1);
  expect(buttons().at(-1)!.right).toBeLessThanOrEqual(
    screen.getByRole('navigation').getBoundingClientRect().right,
  );
  // The minimum of WCAG 2.5.8.
  for (const { width, height } of buttons())
    expect(Math.min(width, height)).toBeGreaterThanOrEqual(24);
  expect(screen.getByRole('button', { name: 'Next' })).toBeVisible();
});

it('the buttons do not move from page to page', async () => {
  await page.viewport(800, 500);
  const { rerender } = render(example(1, 60));
  await expect.poll(() => buttons()).toHaveLength(8);
  const right = buttons().at(-1)!.right;
  for (const current of [4, 30, 57, 60]) {
    rerender(example(current, 60));
    expect(buttons().at(-1)!.right, `page ${current}`).toBeCloseTo(right, 0);
  }
});
