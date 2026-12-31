import type { ComponentPropsWithRef, ReactNode } from 'react';
import { CoverButton, CoverLink } from '../../utils/Cover.js';
import type { CoverButtonProps, CoverLinkProps } from '../../utils/Cover.js';
import { cx } from '../../utils/cx.js';
import './List.css';

export type ListProps = ComponentPropsWithRef<'ul'>;

/**
 * Items of the same kind, one per row. To compare columns of numbers, use a table. When people choose the
 * order, use a `SortableList`.
 *
 * ```tsx
 * <List aria-label="Tasks">
 *   <ListRow
 *     start={<CheckCircle label="Complete Send the contract" />}
 *     meta={<Badge variant="warning">Due today</Badge>}
 *     end={<IconButton label="Options"><Ellipsis /></IconButton>}
 *   >
 *     <ListRowTitle><ListRowButton onClick={open}>Send the contract</ListRowButton></ListRowTitle>
 *     <ListRowDescription>Website</ListRowDescription>
 *   </ListRow>
 * </List>
 * ```
 */
export function List({ className, ...props }: ListProps) {
  // Without the explicit role, Safari does not treat a list without markers as a list.
  // eslint-disable-next-line jsx-a11y/no-redundant-roles
  return <ul role="list" {...props} className={cx('azio-list', className)} />;
}

export interface ListRowProps extends ComponentPropsWithRef<'li'> {
  /** Before the content: a `CheckCircle`, an `Avatar` or an `IconTile`. */
  start?: ReactNode;
  /** Short data, such as a deadline. Goes below the content when there is no room beside it. */
  meta?: ReactNode;
  /** Action of the row, always at the end. */
  end?: ReactNode;
}

/** To make the whole row open something, put a `ListRowLink` or `ListRowButton` around its title. */
export function ListRow({ start, meta, end, className, children, ...props }: ListRowProps) {
  return (
    <li {...props} className={cx('azio-cover-area azio-list-row', className)}>
      {start && <div className="azio-list-row__side">{start}</div>}
      <div className="azio-list-row__main">
        <div className="azio-list-row__content">{children}</div>
        {meta && <div className="azio-list-row__meta">{meta}</div>}
      </div>
      {end && <div className="azio-list-row__side">{end}</div>}
    </li>
  );
}

export type ListRowTitleProps = ComponentPropsWithRef<'p'>;

/** Not a heading: the list already gives the structure. */
export function ListRowTitle({ className, ...props }: ListRowTitleProps) {
  return <p {...props} className={cx('azio-list-row-title', className)} />;
}

export type ListRowDescriptionProps = ComponentPropsWithRef<'p'>;

export function ListRowDescription({ className, ...props }: ListRowDescriptionProps) {
  return <p {...props} className={cx('azio-list-row-description', className)} />;
}

export type ListRowLinkProps = CoverLinkProps;

/** Link that covers the whole row. The other controls of the row keep working on their own. */
export const ListRowLink = CoverLink;

export type ListRowButtonProps = CoverButtonProps;

/** Button that covers the whole row, for when it opens something on the same page. */
export const ListRowButton = CoverButton;
