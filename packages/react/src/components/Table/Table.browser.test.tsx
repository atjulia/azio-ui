import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { axeViolations } from '../../../test/axe.js';
import { pressTab } from '../../../test/keyboard.js';
import { Checkbox } from '../Checkbox/index.js';
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from './Table.js';
import type { TableProps } from './Table.js';

function Example({ width, ...props }: TableProps & { width: number }) {
  return (
    <div style={{ inlineSize: width }}>
      <button>Before</button>
      <Table caption="Orders" {...props}>
        <TableHeader>
          <TableRow>
            <TableHeaderCell onSort={() => {}}>Customer</TableHeaderCell>
            <TableHeaderCell>Date</TableHeaderCell>
            <TableHeaderCell align="end" onSort={() => {}}>
              Total
            </TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 12 }, (_, index) => (
            <TableRow key={index}>
              <TableHeaderCell scope="row">Customer{index}</TableHeaderCell>
              <TableCell>
                <button>Open {index}</button>
              </TableCell>
              <TableCell align="end">$1,120.00</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

const area = () => screen.getByRole('table').parentElement!;

describe('Table in the browser', () => {
  it('is a stop for the keyboard only when it scrolls', async () => {
    const { container, rerender } = render(<Example width={600} />);
    await expect.poll(() => area().scrollWidth).toBe(area().clientWidth);
    screen.getByRole('button', { name: 'Before' }).focus();
    await pressTab();
    expect(screen.getByRole('button', { name: 'Customer' })).toHaveFocus();

    rerender(<Example width={200} />);
    await expect.poll(() => area().getAttribute('tabindex')).toBe('0');
    expect(screen.getByRole('group', { name: 'Orders' })).toBe(area());
    screen.getByRole('button', { name: 'Before' }).focus();
    await pressTab();
    expect(area()).toHaveFocus();
    // WebKit ignores the first arrow after the focus, in any scrolling area.
    await expect
      .poll(async () => {
        await userEvent.keyboard('{ArrowRight}');
        return area().scrollLeft;
      })
      .toBeGreaterThan(0);
    expect(await axeViolations(container)).toEqual([]);

    rerender(<Example width={600} />);
    await expect.poll(() => area().hasAttribute('tabindex')).toBe(false);
  });

  it('with a height, the header stays in view and does not cover what gets the focus', async () => {
    render(<Example width={600} captionHidden style={{ blockSize: 200 }} />);
    const header = screen.getByRole('columnheader', { name: 'Date' });
    area().scrollTop = 400;
    const { top, bottom } = header.getBoundingClientRect();
    expect(top).toBeCloseTo(area().getBoundingClientRect().top + 1, 0);

    const button = screen.getByRole('button', { name: 'Open 2' });
    expect(button.getBoundingClientRect().bottom).toBeLessThan(bottom);
    button.focus();
    // WebKit scrolls only in the next frame.
    await expect.poll(() => button.getBoundingClientRect().top).toBeGreaterThanOrEqual(bottom);
  });

  it.each(['ltr', 'rtl'])('the title of a column of numbers is over them, in %s', (dir) => {
    document.documentElement.dir = dir;
    render(<Example width={600} />);
    const edge = (element: Element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      const rect = range.getBoundingClientRect();
      return dir === 'ltr' ? rect.right : rect.left;
    };
    const title = screen.getByRole('button', { name: 'Total' }).firstChild!;
    const range = document.createRange();
    range.selectNodeContents(title);
    const rect = range.getBoundingClientRect();
    expect(dir === 'ltr' ? rect.right : rect.left).toBeCloseTo(
      edge(screen.getAllByRole('cell', { name: '$1,120.00' })[0]!),
      0,
    );
  });

  it.each(['sm', 'md'] as const)('in size %s, a checkbox is easy to hit in its row', (size) => {
    render(
      <Table aria-label="Orders" size={size}>
        <TableBody>
          {['Ana', 'Bruno'].map((name) => (
            <TableRow key={name}>
              <TableCell>
                <Checkbox aria-label={name} />
              </TableCell>
              <TableCell>{name}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Ana' });
    const { left, right, top, bottom } = checkbox.getBoundingClientRect();
    const [x, y] = [(left + right) / 2, (top + bottom) / 2];
    // 32 px, more than the 24 of WCAG 2.5.8. Each row keeps its own.
    for (const [dx, dy] of [
      [-16, 0],
      [16, 0],
      [0, -16],
      [0, 16],
    ] as const)
      expect(document.elementFromPoint(x + dx, y + dy), `${dx}, ${dy}`).toBe(checkbox);
    const other = screen.getByRole('checkbox', { name: 'Bruno' });
    expect(document.elementFromPoint(x, other.getBoundingClientRect().top - 5)).toBe(other);
  });

  it('the titles are on the same line, with a button or without one', () => {
    render(<Example width={600} />);
    const middle = (element: Element) => {
      const range = document.createRange();
      range.selectNode(element.firstChild!);
      const { top, bottom } = range.getBoundingClientRect();
      return (top + bottom) / 2;
    };
    const plain = middle(screen.getByRole('columnheader', { name: 'Date' }));
    for (const name of ['Customer', 'Total'])
      expect(middle(screen.getByRole('button', { name })), name).toBeCloseTo(plain, 0);
  });

  it('the caption stays in view when the columns scroll', async () => {
    render(<Example width={200} />);
    const left = () => screen.getByText('Orders').getBoundingClientRect().left;
    const before = left();
    area().scrollLeft = 80;
    await expect.poll(() => area().scrollLeft).toBe(80);
    expect(left()).toBeCloseTo(before, 0);
  });
});
