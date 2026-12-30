import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from './Table.js';
import type { TableProps, TableSort } from './Table.js';

function Example(props: TableProps) {
  return (
    <Table caption="Orders" {...props}>
      <TableHeader>
        <TableRow>
          <TableHeaderCell>Customer</TableHeaderCell>
          <TableHeaderCell align="end">Total</TableHeaderCell>
          <TableHeaderCell labelHidden>Actions</TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow selected>
          <TableHeaderCell scope="row">Ana Souza</TableHeaderCell>
          <TableCell align="end">$120.00</TableCell>
          <TableCell />
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableHeaderCell scope="row">Total</TableHeaderCell>
          <TableCell align="end" colSpan={2}>
            $120.00
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

describe('Table', () => {
  it('is a native table, named by its caption, with the headers of columns and rows', async () => {
    const { container } = render(<Example />);
    expect(screen.getByRole('table', { name: 'Orders' })).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual([
      'Customer',
      'Total',
      'Actions',
    ]);
    expect(screen.getByRole('rowheader', { name: 'Ana Souza' })).toBeInTheDocument();
    expect(screen.getAllByRole('rowgroup')).toHaveLength(3);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('the caption can be only for the screen reader, or give place to another name', () => {
    const { rerender } = render(<Example captionHidden />);
    expect(screen.getByRole('table', { name: 'Orders' })).toBeInTheDocument();
    expect(screen.getByRole('caption')).toHaveClass('azio-visually-hidden');
    rerender(<Example caption={undefined} aria-label="Sales" />);
    expect(screen.getByRole('table', { name: 'Sales' })).toBeInTheDocument();
    expect(screen.queryByRole('caption')).not.toBeInTheDocument();
  });

  it('sorts from the title of the column, and says how it is sorted', async () => {
    function Sorted() {
      const [sort, setSort] = useState<TableSort>('none');
      return (
        <Table caption="Orders">
          <TableHeader>
            <TableRow>
              <TableHeaderCell
                sort={sort}
                onSort={() => setSort(sort === 'ascending' ? 'descending' : 'ascending')}
              >
                Customer
              </TableHeaderCell>
              <TableHeaderCell>Date</TableHeaderCell>
            </TableRow>
          </TableHeader>
        </Table>
      );
    }
    const { container } = render(<Sorted />);
    const header = screen.getByRole('columnheader', { name: 'Customer' });
    const button = screen.getByRole('button', { name: 'Customer' });
    expect(header).not.toHaveAttribute('aria-sort');
    const icon = () => header.querySelector('path')!.getAttribute('d');
    const icons = [icon()];

    await userEvent.click(button);
    expect(header).toHaveAttribute('aria-sort', 'ascending');
    icons.push(icon());
    await userEvent.keyboard('{Enter}');
    expect(header).toHaveAttribute('aria-sort', 'descending');
    icons.push(icon());

    // The shape says it too, and the button does not lose the focus.
    expect(new Set(icons).size).toBe(3);
    expect(button).toHaveFocus();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('sends the style to the scrolling area, and the rest to the table and its parts', () => {
    const table = createRef<HTMLTableElement>();
    const row = createRef<HTMLTableRowElement>();
    const cell = createRef<HTMLTableCellElement>();
    render(
      <Table ref={table} aria-label="Orders" className="mine" style={{ height: 200 }} id="t">
        <TableBody className="body">
          <TableRow ref={row} className="yours">
            <TableCell ref={cell} className="ours" colSpan={2}>
              A
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(table.current).toHaveAttribute('id', 't');
    expect(table.current!.parentElement).toHaveClass('azio-table-area', 'mine');
    expect(table.current!.parentElement).toHaveStyle({ height: '200px' });
    expect(table.current!.tBodies[0]).toHaveClass('azio-table__body', 'body');
    expect(row.current).toHaveClass('azio-table__row', 'yours');
    expect(cell.current).toHaveClass('azio-table__cell', 'ours');
    expect(cell.current).toHaveAttribute('colspan', '2');
  });
});
