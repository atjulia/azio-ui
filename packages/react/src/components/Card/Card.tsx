import type { ComponentPropsWithRef } from 'react';
import type { CategoryColor } from '../../styles/category.js';
import { cx } from '../../utils/cx.js';
import type { LinkProps } from '../Link/index.js';
import '../../styles/category.css';
import './Card.css';

export interface CardProps extends Omit<ComponentPropsWithRef<'div'>, 'color'> {
  /**
   * Tints the top of the card. It is decorative: also say the subject in the text. An `IconTile` or a
   * `StepProgress` inside follows it.
   */
  color?: CategoryColor;
}

/**
 * Groups content about one thing. To make the whole card open something, put a `CardLink` or a
 * `CardButton` around its title. Other buttons and links in the card keep working on their own.
 *
 * ```tsx
 * <Card color="blue">
 *   <CardHeader>
 *     <IconTile><Globe /></IconTile>
 *     <CardTitle><CardLink href="/projects/1">Website</CardLink></CardTitle>
 *     <IconButton label="Remove"><Trash /></IconButton>
 *   </CardHeader>
 *   <CardDescription>New layout and texts.</CardDescription>
 *   <CardFooter>Updated today</CardFooter>
 * </Card>
 * ```
 */
export function Card({ color, className, ...props }: CardProps) {
  return <div {...props} className={cx('azio-category azio-card', className)} data-color={color} />;
}

export type CardHeaderProps = ComponentPropsWithRef<'div'>;

/** The title takes the room that is left: put an `IconTile` before it, a button or `Badge` after. */
export function CardHeader({ className, ...props }: CardHeaderProps) {
  return <div {...props} className={cx('azio-card-header', className)} />;
}

export interface CardTitleProps extends ComponentPropsWithRef<'h3'> {
  /** Heading level. Follow the outline of the page, not the size of the text. */
  level?: 2 | 3 | 4 | 5 | 6;
}

export function CardTitle({ level = 3, className, children, ...props }: CardTitleProps) {
  const Heading = `h${level}` as const;
  return (
    <Heading {...props} className={cx('azio-card-title', className)}>
      {children}
    </Heading>
  );
}

export type CardDescriptionProps = ComponentPropsWithRef<'p'>;

export function CardDescription({ className, ...props }: CardDescriptionProps) {
  return <p {...props} className={cx('azio-card-description', className)} />;
}

export type CardFooterProps = ComponentPropsWithRef<'div'>;

/** Supporting information. Stays at the bottom when cards side by side have different heights. */
export function CardFooter({ className, ...props }: CardFooterProps) {
  return <div {...props} className={cx('azio-card-footer', className)} />;
}

export type CardLinkProps = LinkProps;

/** Link that covers the whole card. Use one per card, around the text that names it. */
export function CardLink({ render, className, children, ...props }: CardLinkProps) {
  const linkProps = { ...props, className: cx('azio-card__target', className), children };
  return render ? render(linkProps) : <a {...linkProps}>{children}</a>;
}

export type CardButtonProps = ComponentPropsWithRef<'button'>;

/** Button that covers the whole card, for when it opens something on the same page. */
export function CardButton({ type = 'button', className, ...props }: CardButtonProps) {
  return <button {...props} type={type} className={cx('azio-card__target', className)} />;
}
