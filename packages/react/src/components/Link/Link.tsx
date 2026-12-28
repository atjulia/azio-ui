import type { ComponentPropsWithRef, ReactElement } from 'react';
import { cx } from '../../utils/cx.js';
import './Link.css';

export interface LinkProps extends ComponentPropsWithRef<'a'> {
  /** Renders the link of a router instead of a plain `<a>`. Pass on every prop it receives. */
  render?: (props: ComponentPropsWithRef<'a'>) => ReactElement;
}

/**
 * Takes people to another page or place on the page. To perform an action, use `Button`.
 *
 * ```tsx
 * <Link href="/help">Help</Link>
 * <Link render={(props) => <RouterLink {...props} to="/help" />}>Help</Link>
 * ```
 */
export function Link({ render, className, children, ...props }: LinkProps) {
  const linkProps = { ...props, className: cx('azio-link', className), children };
  return render ? render(linkProps) : <a {...linkProps}>{children}</a>;
}
