'use client';

import { useContext, useId, useMemo, useState } from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import { useMediaQuery } from '../../utils/useMediaQuery.js';
import { Avatar } from '../Avatar/index.js';
import { IconButton } from '../IconButton/index.js';
import type { IconButtonProps } from '../IconButton/index.js';
import { Menu, MenuList, MenuTrigger } from '../Menu/index.js';
import { AppShellContext } from './AppShellContext.js';
import type { AppShellContextValue } from './AppShellContext.js';
import './AppShell.css';

function useAppShellContext(component: string): AppShellContextValue {
  const context = useContext(AppShellContext);
  if (!context) throw new Error(`${component} must be inside an AppShell.`);
  return context;
}

export interface AppShellProps extends ComponentPropsWithRef<'div'> {
  /** Text of the link that skips the menu. It appears on the first Tab of the page. */
  skipLinkLabel: string;
  /** Shows only the icons of the sidebar. Has no effect on small screens. */
  collapsed?: boolean;
  /** Initial state, when `collapsed` is not controlled. */
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}

/**
 * Structure of an application: a sidebar and the page. On small screens, the header and the footer
 * of the sidebar become a bar at the top, and the navigation, a bar at the bottom. Five items fit
 * there; with more, it scrolls sideways. Use one per page.
 *
 * `--azio-app-shell-sidebar-width` changes the width of the sidebar.
 *
 * ```tsx
 * <AppShell skipLinkLabel="Skip to content">
 *   <AppShellSidebar>
 *     <AppShellHeader>
 *       <AppShellBrand logo={<Logo />}>Acme</AppShellBrand>
 *       <AppShellToggle label="Sidebar"><PanelLeft /></AppShellToggle>
 *     </AppShellHeader>
 *     <AppShellNav aria-label="Main">
 *       <NavItem href="/" icon={<House />} current>Home</NavItem>
 *     </AppShellNav>
 *     <AppShellFooter>
 *       <AppShellUser name="Ana Souza" description="ana@example.com">
 *         <MenuItem>Sign out</MenuItem>
 *       </AppShellUser>
 *     </AppShellFooter>
 *   </AppShellSidebar>
 *   <AppShellMain>…</AppShellMain>
 * </AppShell>
 * ```
 */
export function AppShell({
  skipLinkLabel,
  collapsed: controlled,
  defaultCollapsed = false,
  onCollapsedChange,
  className,
  children,
  ...props
}: AppShellProps) {
  const id = useId();
  const [internal, setInternal] = useState(defaultCollapsed);
  const collapsed = controlled ?? internal;
  const small = useMediaQuery('(max-width: 47.99rem)');
  const mainId = `azio-app-shell-${id}-main`;

  const context = useMemo<AppShellContextValue>(
    () => ({
      collapsed: collapsed && !small,
      small,
      setCollapsed: (next) => {
        setInternal(next);
        onCollapsedChange?.(next);
      },
      sidebarId: `azio-app-shell-${id}-sidebar`,
      mainId,
    }),
    [collapsed, small, id, mainId, onCollapsedChange],
  );

  return (
    <AppShellContext value={context}>
      <div
        {...props}
        className={cx('azio-app-shell', className)}
        data-collapsed={collapsed || undefined}
      >
        <a
          href={`#${mainId}`}
          className="azio-app-shell__skip-link"
          onClick={(event) => {
            // Moves the focus without changing the address, which may belong to a router.
            event.preventDefault();
            document.getElementById(mainId)?.focus();
          }}
        >
          {skipLinkLabel}
        </a>
        {children}
      </div>
    </AppShellContext>
  );
}

export type AppShellSidebarProps = Omit<ComponentPropsWithRef<'header'>, 'id'>;

/** Holds the header, the navigation and the footer. It is the `banner` landmark of the page. */
export function AppShellSidebar({ className, ...props }: AppShellSidebarProps) {
  const { sidebarId } = useAppShellContext('AppShellSidebar');
  return <header {...props} id={sidebarId} className={cx('azio-app-shell-sidebar', className)} />;
}

export type AppShellHeaderProps = ComponentPropsWithRef<'div'>;

/** Top of the sidebar: the logo and the `AppShellToggle`. */
export function AppShellHeader({ className, ...props }: AppShellHeaderProps) {
  return <div {...props} className={cx('azio-app-shell-header', className)} />;
}

export interface AppShellBrandProps extends ComponentPropsWithRef<'div'> {
  /** Stays when the sidebar is collapsed. An `IconTile`, an `Avatar` or your own image. */
  logo: ReactNode;
  /** Name of the product or of the workspace. */
  children: ReactNode;
  /** Second line, such as the plan. */
  description?: ReactNode;
}

/** The product, at the top of the sidebar. */
export function AppShellBrand({
  logo,
  description,
  className,
  children,
  ...props
}: AppShellBrandProps) {
  return (
    <div {...props} className={cx('azio-app-shell-brand', className)}>
      {logo}
      <Lines name={children} description={description} />
    </div>
  );
}

/** Name over description, cut at the end when they do not fit. */
function Lines({ name, description }: { name: ReactNode; description: ReactNode }) {
  return (
    <span className="azio-app-shell__lines">
      <span className="azio-app-shell__name">{name}</span>{' '}
      {description && <span className="azio-app-shell__description">{description}</span>}
    </span>
  );
}

export interface AppShellToggleProps extends Omit<IconButtonProps, 'aria-expanded'> {
  /** Name what it opens and closes, such as "Sidebar". The state is announced on its own. */
  label: string;
}

/** Collapses and expands the sidebar. Hidden on small screens, where there is nothing to collapse. */
export function AppShellToggle({ onClick, className, ...props }: AppShellToggleProps) {
  const { collapsed, setCollapsed, sidebarId } = useAppShellContext('AppShellToggle');
  return (
    <IconButton
      {...props}
      aria-expanded={!collapsed}
      aria-controls={sidebarId}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setCollapsed(!collapsed);
      }}
      className={cx('azio-app-shell-toggle', className)}
    />
  );
}

export interface AppShellNavProps extends ComponentPropsWithRef<'nav'> {
  /** Tells this navigation apart from others on the page. */
  'aria-label': string;
}

/** The main navigation. Takes `NavItem`, `NavSubmenu` and `NavGroup`. */
export function AppShellNav({ className, children, ...props }: AppShellNavProps) {
  return (
    <nav {...props} className={cx('azio-app-shell-nav', className)}>
      <ul className="azio-app-shell-nav__list">{children}</ul>
    </nav>
  );
}

export type AppShellFooterProps = ComponentPropsWithRef<'div'>;

/** Bottom of the sidebar: the `AppShellUser`. On small screens, it goes to the top bar. */
export function AppShellFooter({ className, ...props }: AppShellFooterProps) {
  return <div {...props} className={cx('azio-app-shell-footer', className)} />;
}

export interface AppShellUserProps {
  /** Name of the person. The initials come from it. */
  name: string;
  /** Second line, such as the e-mail or the role. */
  description?: ReactNode;
  /** Picture of the person. */
  src?: string;
  /** Replaces the picture, for example by an `Avatar` with a color. */
  avatar?: ReactNode;
  /** `MenuItem` and `MenuSeparator`. Without them, it only shows who is signed in. */
  children?: ReactNode;
  className?: string;
}

/**
 * The person who is signed in, and the menu of the account. When there is only room for the picture,
 * the name is still read by the screen reader.
 */
export function AppShellUser({
  name,
  description,
  src,
  avatar = <Avatar aria-hidden name={name} src={src} />,
  children,
  className,
}: AppShellUserProps) {
  const { collapsed, small } = useAppShellContext('AppShellUser');
  const content = (
    <>
      {avatar}
      <Lines name={name} description={description} />
    </>
  );

  if (!children) return <div className={cx('azio-app-shell-user', className)}>{content}</div>;

  return (
    <Menu>
      <MenuTrigger variant="ghost" className={cx('azio-app-shell-user', className)}>
        {content}
        <svg
          aria-hidden="true"
          className="azio-app-shell-user__icon"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 6l3-3 3 3M5 10l3 3 3-3" />
        </svg>
      </MenuTrigger>
      <MenuList
        className="azio-app-shell-user__menu"
        side={small ? 'bottom' : collapsed ? 'end' : 'top'}
        align={small || collapsed ? 'end' : 'start'}
      >
        {children}
      </MenuList>
    </Menu>
  );
}

export type AppShellMainProps = Omit<ComponentPropsWithRef<'main'>, 'id'>;

/** The page. */
export function AppShellMain({ onFocus, className, ...props }: AppShellMainProps) {
  const { mainId } = useAppShellContext('AppShellMain');
  return (
    <main
      {...props}
      id={mainId}
      tabIndex={-1}
      onFocus={(event) => {
        onFocus?.(event);
        // Safari ignores `scroll-padding` on focus, and would leave the element behind the bottom
        // bar. Only on visible focus: scrolling on a click would move the target from under the
        // pointer. jsdom has no `scrollIntoView`.
        if (event.target !== event.currentTarget && event.target.matches(':focus-visible')) {
          event.target.scrollIntoView?.({ block: 'nearest' });
        }
      }}
      className={cx('azio-app-shell-main', className)}
    />
  );
}
