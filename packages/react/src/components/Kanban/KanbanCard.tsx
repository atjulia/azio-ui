import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { CategoryColor } from '../../styles/category.js';
import { cx } from '../../utils/cx.js';
import '../../styles/category.css';
import './KanbanCard.css';

export interface KanbanCardProps extends Omit<ComponentPropsWithRef<'div'>, 'color'> {
  /** Color of the card's subject. The header, the icons and the `StepProgress` inside it follow it. */
  color?: CategoryColor;
}

/**
 * Organizes the content of a `Kanban` card. The parts are optional, go in any order and mix with
 * anything of yours: `Badge`, `StepProgress`, image, button.
 *
 * ```tsx
 * <Kanban
 *   renderCard={(ticket) => (
 *     <KanbanCard color="cyan">
 *       <KanbanCardHeader>{ticket.product}</KanbanCardHeader>
 *       <KanbanCardTitle>{ticket.title}</KanbanCardTitle>
 *       <KanbanCardRow variant="subtle" end={ticket.due}>{ticket.owner}</KanbanCardRow>
 *     </KanbanCard>
 *   )}
 *   …
 * />
 * ```
 */
export function KanbanCard({ color, className, ...props }: KanbanCardProps) {
  return (
    <div
      {...props}
      className={cx('azio-category azio-kanban-card', className)}
      data-color={color}
    />
  );
}

export type KanbanCardHeaderProps = ComponentPropsWithRef<'div'>;

/** Short line above the title, in the card's color: subject, code or source, with or without an icon. */
export function KanbanCardHeader({ className, ...props }: KanbanCardHeaderProps) {
  return <div {...props} className={cx('azio-kanban-card-header', className)} />;
}

export type KanbanCardTitleProps = ComponentPropsWithRef<'p'>;

/** Not a heading, so the heading structure of the page does not change. It can contain a link. */
export function KanbanCardTitle({ className, ...props }: KanbanCardTitleProps) {
  return <p {...props} className={cx('azio-kanban-card-title', className)} />;
}

export type KanbanCardRowVariant = 'default' | 'subtle';

export interface KanbanCardRowProps extends ComponentPropsWithRef<'div'> {
  /** Content at the opposite end. Wraps to the next line if it does not fit. */
  end?: ReactNode;
  /** `subtle` for supporting information. */
  variant?: KanbanCardRowVariant;
}

/**
 * Row with content at the start and, if you want, at the end. An icon that conveys something on its
 * own needs a name: `role="img"` and `aria-label`.
 */
export function KanbanCardRow({
  end,
  variant = 'default',
  className,
  children,
  ...props
}: KanbanCardRowProps) {
  return (
    <div {...props} className={cx('azio-kanban-card-row', className)} data-variant={variant}>
      <div className="azio-kanban-card-row__start">{children}</div>
      {end && <div className="azio-kanban-card-row__end">{end}</div>}
    </div>
  );
}
