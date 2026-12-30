import type { ComponentPropsWithRef } from 'react';
import { Arrow } from '../../utils/Arrow.js';
import { cx } from '../../utils/cx.js';
import type { LinkProps } from '../Link/index.js';
import './Breadcrumb.css';

export interface BreadcrumbProps extends Omit<ComponentPropsWithRef<'nav'>, 'aria-label'> {
  /** Name of the navigation, such as "You are here". */
  label: string;
}

/**
 * Where the page is in the site, with a link to each level above it. It adds to the main navigation,
 * and does not replace it. With a single level, it is not needed.
 *
 * ```tsx
 * <Breadcrumb label="You are here">
 *   <BreadcrumbItem href="/">Home</BreadcrumbItem>
 *   <BreadcrumbItem render={(props) => <RouterLink {...props} to="/projects" />}>Projects</BreadcrumbItem>
 *   <BreadcrumbItem current>Website</BreadcrumbItem>
 * </Breadcrumb>
 * ```
 */
export function Breadcrumb({ label, className, children, ...props }: BreadcrumbProps) {
  return (
    <nav {...props} aria-label={label} className={cx('azio-breadcrumb', className)}>
      {/* Without the explicit role, Safari does not treat a list without markers as a list. */}
      {/* eslint-disable-next-line jsx-a11y/no-redundant-roles */}
      <ol role="list" className="azio-breadcrumb__list">
        {children}
      </ol>
    </nav>
  );
}

export interface BreadcrumbItemProps extends LinkProps {
  /** The page the person is on. Without `href` or `render`, it is text, and not a link to itself. */
  current?: boolean;
}

/** One level. `render` can also bring a `Menu`, to group the levels in the middle of a long path. */
export function BreadcrumbItem({
  current = false,
  render,
  className,
  children,
  ...props
}: BreadcrumbItemProps) {
  const linkProps = {
    ...props,
    'aria-current': current ? ('page' as const) : undefined,
    className: cx('azio-breadcrumb__link', className),
    children,
  };
  return (
    <li className="azio-breadcrumb__item">
      <Arrow to="next" />
      {render ? render(linkProps) : <a {...linkProps}>{children}</a>}
    </li>
  );
}
