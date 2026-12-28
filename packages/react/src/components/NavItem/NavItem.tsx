'use client';

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import { trackPosition } from '../../utils/trackPosition.js';
import { AppShellContext } from '../AppShell/AppShellContext.js';
import type { LinkProps } from '../Link/index.js';
import { Tooltip } from '../Tooltip/index.js';
import '../../styles/floating.css';
import '../../styles/raised.css';
import './NavItem.css';

/** Inside a `NavSubmenu`, where there is always room for the text. */
const NestedContext = createContext<{ close: () => void } | null>(null);

const isPresent = (node: ReactNode) => node !== undefined && node !== null && node !== false;

interface ContentProps {
  icon?: ReactNode;
  count?: ReactNode;
  children: ReactNode;
}

function Content({ icon, count, children }: ContentProps) {
  return (
    <>
      {icon && <span className="azio-nav-item__icon">{icon}</span>}
      <span className="azio-nav-item__text">{children}</span>{' '}
      {isPresent(count) && <span className="azio-nav-item__count">{count}</span>}
    </>
  );
}

export interface NavItemProps extends LinkProps {
  /** Always needed outside a `NavSubmenu`: it is all that is left when the sidebar is collapsed. */
  icon?: ReactNode;
  /** Short text. */
  children: ReactNode;
  /** The page the person is on. */
  current?: boolean;
  /** How many things wait there. Read after the text. */
  count?: ReactNode;
}

/**
 * A page in the navigation of an `AppShell`. It is a list item, so it goes directly inside
 * `AppShellNav`, `NavGroup` or `NavSubmenu`.
 *
 * ```tsx
 * <NavItem href="/inbox" icon={<Inbox />} count={3} current>Inbox</NavItem>
 * <NavItem render={(props) => <RouterLink {...props} to="/inbox" />} icon={<Inbox />}>Inbox</NavItem>
 * ```
 */
export function NavItem({ icon, children, current, count, onClick, ...props }: NavItemProps) {
  const nested = useContext(NestedContext);
  const collapsed = useContext(AppShellContext)?.collapsed && !nested;

  const link = (
    <NavLink
      {...props}
      aria-current={current ? 'page' : undefined}
      data-nested={nested ? true : undefined}
      onClick={(event) => {
        onClick?.(event);
        // The page may change without a reload, when the link belongs to a router.
        nested?.close();
      }}
    >
      <Content icon={icon} count={count}>
        {children}
      </Content>
    </NavLink>
  );

  return (
    <li>
      {collapsed ? (
        <Tooltip
          type="label"
          side="end"
          content={
            <>
              {children} {isPresent(count) && count}
            </>
          }
        >
          {link}
        </Tooltip>
      ) : (
        link
      )}
    </li>
  );
}

/** Takes the props that `Tooltip` adds, and passes them on to the link. */
function NavLink({ render, className, children, ...props }: LinkProps) {
  const linkProps = { ...props, className: cx('azio-nav-item', className), children };
  return render ? render(linkProps) : <a {...linkProps}>{children}</a>;
}

export interface NavGroupProps extends Omit<ComponentPropsWithRef<'li'>, 'children'> {
  /** Title over the items. When the sidebar is collapsed, a line takes its place. */
  label: ReactNode;
  children: ReactNode;
}

/** Items about the same thing, under a title. */
export function NavGroup({ label, className, children, ...props }: NavGroupProps) {
  const id = `azio-nav-group-${useId()}`;
  return (
    <li {...props} className={cx('azio-nav-group', className)}>
      <span id={id} className="azio-nav-group__label">
        {label}
      </span>
      <ul aria-labelledby={id} className="azio-app-shell-nav__list">
        {children}
      </ul>
    </li>
  );
}

export interface NavSubmenuProps extends Omit<
  ComponentPropsWithRef<'button'>,
  'id' | 'type' | 'children' | 'popover'
> {
  icon: ReactNode;
  /** Text of the button. It does not lead to a page: put the main one among the items. */
  label: ReactNode;
  count?: ReactNode;
  /** `NavItem`, with or without icons. */
  children: ReactNode;
  /** Starts open. Use it when the current page is inside. */
  defaultOpen?: boolean;
}

/**
 * Item that opens other items below it. When there is no room for them, in the collapsed sidebar and
 * in the bar of small screens, they open in a floating panel.
 *
 * ```tsx
 * <NavSubmenu icon={<Folder />} label="Projects" defaultOpen>
 *   <NavItem href="/projects/site" current>Website</NavItem>
 *   <NavItem href="/projects/app">App</NavItem>
 * </NavSubmenu>
 * ```
 */
export function NavSubmenu({
  icon,
  label,
  count,
  children,
  defaultOpen = false,
  onClick,
  className,
  ref,
  ...props
}: NavSubmenuProps) {
  const shell = useContext(AppShellContext);
  const collapsed = shell?.collapsed ?? false;
  const small = shell?.small ?? false;
  const floating = collapsed || small;

  const id = useId();
  const triggerId = `azio-nav-submenu-${id}-trigger`;
  const panelId = `azio-nav-submenu-${id}-panel`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => triggerRef.current!, []);

  const [open, setOpen] = useState(defaultOpen);
  const [floatingOpen, setFloatingOpen] = useState(false);
  const expanded = floating ? floatingOpen : open;
  // Left open when the screen or the sidebar changed: there is no floating panel anymore.
  if (!floating && floatingOpen) setFloatingOpen(false);

  const stopTrackingRef = useRef<(() => void) | null>(null);
  useEffect(() => () => stopTrackingRef.current?.(), [floating]);

  const trigger = (
    <button
      {...props}
      ref={triggerRef}
      id={triggerId}
      type="button"
      aria-expanded={expanded}
      aria-controls={panelId}
      popoverTarget={floating ? panelId : undefined}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !floating) setOpen(!open);
      }}
      className={cx('azio-nav-item azio-nav-submenu__trigger', className)}
    >
      <Content icon={icon} count={count}>
        {label}
      </Content>
      <svg
        aria-hidden="true"
        className="azio-nav-submenu__chevron"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 6l4 4 4-4" />
      </svg>
    </button>
  );

  const panelRef = useRef<HTMLDivElement>(null);
  const nested = useMemo(
    () => ({
      close: () => {
        if (panelRef.current?.popover) panelRef.current.hidePopover();
      },
    }),
    [],
  );

  const list = (
    <NestedContext value={nested}>
      <ul aria-labelledby={triggerId} className="azio-nav-submenu__list">
        {children}
      </ul>
    </NestedContext>
  );

  return (
    <li className="azio-nav-submenu">
      {collapsed ? (
        <Tooltip type="label" side="end" content={label}>
          {trigger}
        </Tooltip>
      ) : (
        trigger
      )}
      {floating ? (
        <div
          key="floating"
          ref={panelRef}
          id={panelId}
          popover="auto"
          onToggle={(event) => {
            if (event.target !== event.currentTarget) return;
            const isOpen = event.newState === 'open';
            setFloatingOpen(isOpen);
            stopTrackingRef.current?.();
            stopTrackingRef.current =
              isOpen && triggerRef.current
                ? trackPosition(event.currentTarget, triggerRef.current)
                : null;
          }}
          onBlur={(event) => {
            const next = event.relatedTarget;
            if (!next || event.currentTarget.contains(next) || next === triggerRef.current) return;
            event.currentTarget.hidePopover();
          }}
          className="azio-floating azio-raised azio-nav-submenu__floating"
          data-side={small ? 'top' : 'end'}
          data-align={small ? 'center' : 'start'}
        >
          {collapsed && (
            <span aria-hidden="true" className="azio-nav-group__label">
              {label}
            </span>
          )}
          {list}
        </div>
      ) : (
        <div
          key="inline"
          id={panelId}
          className="azio-nav-submenu__inline"
          data-open={open || undefined}
        >
          {list}
        </div>
      )}
    </li>
  );
}
