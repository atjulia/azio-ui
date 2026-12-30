'use client';

import type { ComponentPropsWithRef, ReactElement, ReactNode } from 'react';
import { Arrow } from '../../utils/Arrow.js';
import { cx } from '../../utils/cx.js';
import { useMediaQuery } from '../../utils/useMediaQuery.js';
import { getPageSlots } from './pages.js';
import './Pagination.css';

export interface PaginationProps extends Omit<
  ComponentPropsWithRef<'nav'>,
  'aria-label' | 'children'
> {
  /** Name of the navigation, such as "Pages of orders". */
  label: string;
  /** Current page, from 1. */
  page: number;
  /** How many pages there are, rounded up. With one or none, nothing shows. */
  pageCount: number;
  /** Called with the chosen page. Without `getHref` or `render`, the pages are buttons. */
  onPageChange?: (page: number) => void;
  /** Address of each page. Makes them links, which open in another tab and work before JavaScript. */
  getHref?: (page: number) => string;
  /** Renders the link of a router. Pass on every prop it receives. */
  render?: (props: ComponentPropsWithRef<'a'>, page: number) => ReactElement;
  /** Text of the buttons at the ends. On small screens, only the arrow shows. */
  previousLabel: string;
  nextLabel: string;
  /** Accessible name of each page, such as "Page 3". */
  getPageLabel: (page: number) => string;
  /** How many pages show on each side of the current one. On small screens, none. */
  siblings?: number;
}

/**
 * Moves between the pages of a long list. After the change, take the focus or the screen to the start
 * of the list. For the steps of a form, use `Button`.
 *
 * ```tsx
 * <Pagination
 *   label="Pages of orders"
 *   page={page}
 *   pageCount={12}
 *   onPageChange={setPage}
 *   previousLabel="Previous"
 *   nextLabel="Next"
 *   getPageLabel={(page) => `Page ${page}`}
 * />
 * ```
 */
export function Pagination({
  label,
  page,
  pageCount: count,
  onPageChange,
  getHref,
  render,
  previousLabel,
  nextLabel,
  getPageLabel,
  siblings = 1,
  className,
  ...props
}: PaginationProps) {
  const small = useMediaQuery('(width < 30rem)');
  // Items divided by the size of the page: the last one may not be full.
  const pageCount = Math.ceil(count);
  if (!(pageCount > 1)) return null;

  const isLink = !!(getHref || render);

  /** `target` outside the pages: there is nowhere to go, but the button stays in place. */
  const renderItem = (target: number, { children, ...itemProps }: ItemProps) => {
    const shared = { ...itemProps, className: cx('azio-pagination__item', itemProps.className) };
    const blocked = target < 1 || target > pageCount;
    const onClick = () => {
      if (!blocked) onPageChange?.(target);
    };

    if (!isLink)
      return (
        // Not `disabled`: the focus would be lost on reaching the last page.
        <button {...shared} type="button" aria-disabled={blocked || undefined} onClick={onClick}>
          {children}
        </button>
      );
    if (blocked)
      // Without `href` it is no longer a link to the browser: the role says what it is.
      return (
        <a {...shared} role="link" aria-disabled="true">
          {children}
        </a>
      );
    const linkProps = { ...shared, children, href: getHref?.(target), onClick };
    return render ? render(linkProps, target) : <a {...linkProps}>{children}</a>;
  };

  return (
    <nav {...props} aria-label={label} className={cx('azio-pagination', className)}>
      {/* Without the explicit role, Safari does not treat a list without markers as a list. */}
      {/* eslint-disable-next-line jsx-a11y/no-redundant-roles */}
      <ul role="list" className="azio-pagination__list">
        <li>
          {/* A filter may leave the current page beyond the last one: this is the way back. */}
          {renderItem(Math.min(page - 1, pageCount), {
            rel: isLink ? 'prev' : undefined,
            className: 'azio-pagination__step',
            children: (
              <>
                <Arrow to="previous" />
                <span className="azio-pagination__text">{previousLabel}</span>
              </>
            ),
          })}
        </li>
        {getPageSlots(page, pageCount, small ? 0 : siblings).map((slot) =>
          typeof slot === 'number' ? (
            <li key={slot}>
              {renderItem(slot, {
                'aria-label': getPageLabel(slot),
                'aria-current': slot === page ? 'page' : undefined,
                children: slot,
              })}
            </li>
          ) : (
            <li key={slot} aria-hidden="true" className="azio-pagination__gap">
              …
            </li>
          ),
        )}
        <li>
          {renderItem(Math.max(page + 1, 1), {
            rel: isLink ? 'next' : undefined,
            className: 'azio-pagination__step',
            children: (
              <>
                <span className="azio-pagination__text">{nextLabel}</span>
                <Arrow to="next" />
              </>
            ),
          })}
        </li>
      </ul>
    </nav>
  );
}

/** What a button and a link have in common. */
interface ItemProps {
  children: ReactNode;
  className?: string;
  rel?: string | undefined;
  'aria-label'?: string;
  'aria-current'?: 'page' | undefined;
}
