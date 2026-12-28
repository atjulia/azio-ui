import type { ComponentPropsWithRef } from 'react';
import type { LinkProps } from '../components/Link/index.js';
import { cx } from './cx.js';
import '../styles/cover.css';

export type CoverLinkProps = LinkProps;

/** Link that covers its container. Use one per container, around the text that names it. */
export function CoverLink({ render, className, children, ...props }: CoverLinkProps) {
  const linkProps = { ...props, className: cx('azio-cover', className), children };
  return render ? render(linkProps) : <a {...linkProps}>{children}</a>;
}

export type CoverButtonProps = ComponentPropsWithRef<'button'>;

/** Button that covers its container, for when it opens something on the same page. */
export function CoverButton({ type = 'button', className, ...props }: CoverButtonProps) {
  return <button {...props} type={type} className={cx('azio-cover', className)} />;
}
