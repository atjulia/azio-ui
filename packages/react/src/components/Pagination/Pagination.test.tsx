import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Pagination } from './Pagination.js';
import type { PaginationProps } from './Pagination.js';

const labels = {
  label: 'Pages of orders',
  previousLabel: 'Previous',
  nextLabel: 'Next',
  getPageLabel: (page: number) => `Page ${page}`,
};

function Example({ page: initial = 1, onPageChange, ...props }: Partial<PaginationProps>) {
  const [page, setPage] = useState(initial);
  return (
    <Pagination
      {...labels}
      page={page}
      pageCount={12}
      onPageChange={(next) => {
        onPageChange?.(next);
        setPage(next);
      }}
      {...props}
    />
  );
}

describe('Pagination', () => {
  it('is a named navigation that says which page is the current one', async () => {
    const { container } = render(<Example page={5} />);
    expect(screen.getByRole('navigation', { name: 'Pages of orders' })).toBeInTheDocument();
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Previous',
      '1',
      '4',
      '5',
      '6',
      '12',
      'Next',
    ]);
    expect(screen.getByRole('button', { name: 'Page 5' })).toHaveAttribute('aria-current', 'page');
    expect(container.querySelectorAll('[aria-current]')).toHaveLength(1);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('goes to the chosen page, to the previous one and to the next one', async () => {
    const onPageChange = vi.fn();
    render(<Example page={5} onPageChange={onPageChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Page 6' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(onPageChange.mock.calls).toEqual([[6], [7], [6]]);
  });

  it('on the last page, the button stops but keeps the focus', async () => {
    const onPageChange = vi.fn();
    render(<Example page={11} onPageChange={onPageChange} />);
    const next = screen.getByRole('button', { name: 'Next' });
    expect(next).not.toHaveAttribute('aria-disabled');
    await userEvent.click(next);
    expect(next).toHaveAttribute('aria-disabled', 'true');
    expect(next).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onPageChange).toHaveBeenCalledOnce();
  });

  it('with an address for each page, it has links', async () => {
    const { container } = render(<Example getHref={(page) => `/orders?page=${page}`} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Page 3' })).toHaveAttribute('href', '/orders?page=3');
    const next = screen.getByRole('link', { name: 'Next' });
    expect(next).toHaveAttribute('href', '/orders?page=2');
    expect(next).toHaveAttribute('rel', 'next');
    const previous = screen.getByRole('link', { name: 'Previous' });
    expect(previous).toHaveAttribute('aria-disabled', 'true');
    expect(previous).not.toHaveAttribute('href');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('renders the link of a router', () => {
    render(
      <Example
        page={2}
        render={(props, page) => (
          <a {...props} data-router="" href={`/${page}`}>
            {props.children}
          </a>
        )}
      />,
    );
    const link = screen.getByRole('link', { name: 'Page 2' });
    expect(link).toHaveAttribute('data-router');
    expect(link).toHaveAttribute('href', '/2');
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveClass('azio-pagination__item');
  });

  it('does not show with a single page', () => {
    const { container, rerender } = render(<Pagination {...labels} page={1} pageCount={1} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<Pagination {...labels} page={1} pageCount={0} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('forwards ref, className and attributes', () => {
    const ref = createRef<HTMLElement>();
    render(<Example ref={ref} className="mine" id="p" />);
    expect(ref.current).toBe(screen.getByRole('navigation'));
    expect(ref.current).toHaveClass('azio-pagination', 'mine');
    expect(ref.current).toHaveAttribute('id', 'p');
  });

  it('when the page no longer exists, goes back to the last one', async () => {
    const onPageChange = vi.fn();
    render(<Example page={9} pageCount={3} onPageChange={onPageChange} />);
    expect(screen.queryByRole('button', { current: 'page' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(3);
  });

  it('before the first page, goes on to it', async () => {
    const onPageChange = vi.fn();
    render(<Example page={-2} pageCount={3} onPageChange={onPageChange} />);
    expect(screen.getByRole('button', { name: 'Previous' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(1);
  });

  it('the last page does not have to be full', () => {
    render(<Example pageCount={21 / 10} />);
    expect(screen.getByRole('button', { name: 'Page 3' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Page 4' })).not.toBeInTheDocument();
  });

  it('without knowing how many pages there are, shows nothing', () => {
    const { container } = render(<Example pageCount={NaN} />);
    expect(container).toBeEmptyDOMElement();
  });
});
