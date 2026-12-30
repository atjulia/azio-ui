import type { ComponentPropsWithRef } from 'react';
import type { CategoryColor } from '../../styles/category.js';
import { CoverButton, CoverLink } from '../../utils/Cover.js';
import type { CoverButtonProps, CoverLinkProps } from '../../utils/Cover.js';
import { cx } from '../../utils/cx.js';
import '../../styles/category.css';
import './Card.css';

export interface CardProps extends Omit<ComponentPropsWithRef<'div'>, 'color'> {
  /**
   * Color of the subject: an `IconTile` or a `StepProgress` inside follows it. It is decorative: also
   * say the subject in the text.
   */
  color?: CategoryColor;
  /** Tints the top of the card with `color`. */
  gradient?: boolean;
  /** `sm` has less padding and a smaller title, for dense lists and side panels. */
  size?: 'sm' | 'md';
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
export function Card({ color, gradient = false, size = 'md', className, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={cx('azio-category azio-cover-area azio-card', className)}
      data-color={color}
      data-gradient={gradient || undefined}
      data-size={size}
    />
  );
}

export type CardMediaProps = ComponentPropsWithRef<'div'>;

/**
 * Image, video or map that reaches the edges of the card. First in the card, it takes the top; last, the
 * bottom. To crop images of different shapes, set `aspectRatio` in `style`.
 *
 * ```tsx
 * <CardMedia style={{ aspectRatio: '16 / 9' }}><img src="/cover.jpg" alt="" /></CardMedia>
 * ```
 */
export function CardMedia({ className, ...props }: CardMediaProps) {
  return <div {...props} className={cx('azio-card-media', className)} />;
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

export type CardLinkProps = CoverLinkProps;

/** Link that covers the whole card. Use one per card, around the text that names it. */
export const CardLink = CoverLink;

export type CardButtonProps = CoverButtonProps;

/** Button that covers the whole card, for when it opens something on the same page. */
export const CardButton = CoverButton;
