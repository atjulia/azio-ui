'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import '../../styles/visually-hidden.css';
import './Table.css';

export interface TableProps extends ComponentPropsWithRef<'table'> {
  /** Title of the table, and its name. Without one, pass `aria-label` or `aria-labelledby`. */
  caption?: ReactNode;
  /** Keeps the `caption` only for the screen reader. */
  captionHidden?: boolean;
  /** `plain` has no frame, for a table that is already inside a `Card`. */
  variant?: 'outline' | 'plain';
  /** `sm` has lower rows. */
  size?: 'sm' | 'md';
}

/**
 * Data to compare in rows and columns. Sorting, filtering and choosing the page are up to the
 * application. For items without columns to compare, use `List`.
 *
 * When it does not fit, it scrolls inside its own area, also with the keyboard. With a height in
 * `style`, the header stays in view.
 *
 * `className` and `style` go to the scrolling area; the rest, to the `<table>`.
 *
 * ```tsx
 * <Table caption="Orders">
 *   <TableHeader>
 *     <TableRow>
 *       <TableHeaderCell>Customer</TableHeaderCell>
 *       <TableHeaderCell align="end">Total</TableHeaderCell>
 *     </TableRow>
 *   </TableHeader>
 *   <TableBody>
 *     <TableRow>
 *       <TableHeaderCell scope="row">Ana Souza</TableHeaderCell>
 *       <TableCell align="end">$120.00</TableCell>
 *     </TableRow>
 *   </TableBody>
 * </Table>
 * ```
 */
export function Table({
  caption,
  captionHidden = false,
  variant = 'outline',
  size = 'md',
  className,
  style,
  children,
  ...props
}: TableProps) {
  const captionId = `azio-table-${useId()}`;
  const areaRef = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);

  // Also when rows are added or a column gets wider.
  useEffect(() => {
    const area = areaRef.current;
    if (!area || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      setScrolls(
        area.scrollWidth > area.clientWidth + 1 || area.scrollHeight > area.clientHeight + 1,
      );
    });
    observer.observe(area);
    observer.observe(area.firstElementChild!);
    return () => observer.disconnect();
  }, []);

  const label = props['aria-label'];
  const labelledBy = props['aria-labelledby'] ?? (label || !caption ? undefined : captionId);

  return (
    <div
      ref={areaRef}
      // A stop for the keyboard only when there is something to scroll.
      {...(scrolls && {
        role: 'group',
        tabIndex: 0,
        'aria-label': label,
        'aria-labelledby': labelledBy,
      })}
      className={cx('azio-table-area', className)}
      style={style}
      data-variant={variant}
      data-size={size}
    >
      <table {...props} className="azio-table">
        {caption && (
          <caption id={captionId} className={cx(captionHidden && 'azio-visually-hidden')}>
            <span className="azio-table__caption">{caption}</span>
          </caption>
        )}
        {children}
      </table>
    </div>
  );
}

export type TableHeaderProps = ComponentPropsWithRef<'thead'>;

/** The row with the names of the columns. */
export function TableHeader({ className, ...props }: TableHeaderProps) {
  return <thead {...props} className={cx('azio-table__header', className)} />;
}

export type TableBodyProps = ComponentPropsWithRef<'tbody'>;

export function TableBody({ className, ...props }: TableBodyProps) {
  return <tbody {...props} className={cx('azio-table__body', className)} />;
}

export type TableFooterProps = ComponentPropsWithRef<'tfoot'>;

/** Totals. */
export function TableFooter({ className, ...props }: TableFooterProps) {
  return <tfoot {...props} className={cx('azio-table__footer', className)} />;
}

export interface TableRowProps extends ComponentPropsWithRef<'tr'> {
  /** Tints the row. It is only visual: what says it to everyone is the `Checkbox` in the row. */
  selected?: boolean;
}

export function TableRow({ selected = false, className, ...props }: TableRowProps) {
  return (
    <tr
      {...props}
      className={cx('azio-table__row', className)}
      data-selected={selected || undefined}
    />
  );
}

export type TableAlign = 'start' | 'center' | 'end';
export type TableSort = 'ascending' | 'descending' | 'none';

export interface TableHeaderCellProps extends Omit<ComponentPropsWithRef<'th'>, 'align'> {
  /** `end` for numbers: they line up, and their column does not wrap. The same as in the cells. */
  align?: TableAlign;
  /** Keeps the text only for the screen reader. For columns of buttons or checkboxes. */
  labelHidden?: boolean;
  /** How the rows are sorted by this column now. */
  sort?: TableSort;
  /** Makes the title a button. The application sorts the rows and changes `sort`. */
  onSort?: () => void;
}

/** Name of a column or, with `scope="row"`, of a row: the cell that says what the row is about. */
export function TableHeaderCell({
  align = 'start',
  labelHidden = false,
  sort = 'none',
  onSort,
  scope = 'col',
  className,
  children,
  ...props
}: TableHeaderCellProps) {
  const label = labelHidden ? <span className="azio-visually-hidden">{children}</span> : children;
  return (
    <th
      {...props}
      scope={scope}
      aria-sort={sort === 'none' ? undefined : sort}
      className={cx('azio-table__cell', className)}
      data-align={align}
    >
      {onSort ? (
        <button type="button" onClick={onSort} className="azio-table__sort">
          {label}
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {sort === 'ascending' && <path d="M8 13V3M4 7l4-4 4 4" />}
            {sort === 'descending' && <path d="M8 3v10M4 9l4 4 4-4" />}
            {/* Another shape, not only another color. */}
            {sort === 'none' && <path d="M5 6l3-3 3 3M5 10l3 3 3-3" />}
          </svg>
        </button>
      ) : (
        label
      )}
    </th>
  );
}

export interface TableCellProps extends Omit<ComponentPropsWithRef<'td'>, 'align'> {
  /** `end` for numbers. */
  align?: TableAlign;
}

export function TableCell({ align = 'start', className, ...props }: TableCellProps) {
  return <td {...props} className={cx('azio-table__cell', className)} data-align={align} />;
}
