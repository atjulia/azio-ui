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
import type { ComponentPropsWithRef, KeyboardEvent, ReactNode, RefObject } from 'react';
import { cx } from '../../utils/cx.js';
import { normalizeText } from '../../utils/normalizeText.js';
import { trackPosition } from '../../utils/trackPosition.js';
import type { FloatingSide } from '../../utils/trackPosition.js';
import { Button } from '../Button/index.js';
import type { ButtonProps } from '../Button/index.js';
import '../../styles/floating.css';
import '../../styles/raised.css';
import './Menu.css';

type InitialFocus = 'first' | 'last' | 'list';

interface MenuContextValue {
  triggerId: string;
  listId: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  listRef: RefObject<HTMLDivElement | null>;
  /** What gets the focus the next time it opens. `list`: the list, with no item highlighted. */
  initialFocusRef: RefObject<InitialFocus>;
  /** Closes and returns the focus to the button. */
  close: () => void;
}

const MenuContext = createContext<MenuContextValue | null>(null);

function useMenuContext(component: string): MenuContextValue {
  const context = useContext(MenuContext);
  if (!context) throw new Error(`${component} must be inside a Menu.`);
  return context;
}

export interface MenuProps {
  children: ReactNode;
}

/**
 * Button that opens a list of actions, or of options that apply right away (`MenuRadioGroup`). To choose
 * a form value, use a select or `RadioGroup`; for site navigation, use a list of links.
 *
 * ```tsx
 * <Menu>
 *   <MenuTrigger>Actions</MenuTrigger>
 *   <MenuList>
 *     <MenuItem onClick={rename}>Rename</MenuItem>
 *     <MenuSeparator />
 *     <MenuItem variant="danger" onClick={remove}>Delete</MenuItem>
 *   </MenuList>
 * </Menu>
 * ```
 */
export function Menu({ children }: MenuProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const initialFocusRef = useRef<InitialFocus>('first');

  const context = useMemo<MenuContextValue>(
    () => ({
      triggerId: `azio-menu-${id}-trigger`,
      listId: `azio-menu-${id}-list`,
      open,
      setOpen,
      triggerRef,
      listRef,
      initialFocusRef,
      close: () => {
        listRef.current?.hidePopover();
        triggerRef.current?.focus({ preventScroll: true });
      },
    }),
    [id, open],
  );

  return <MenuContext value={context}>{children}</MenuContext>;
}

export type MenuTriggerProps = Omit<ButtonProps, 'id' | 'type' | 'popoverTarget'>;

/** Button that opens the menu. With only an icon, it needs `aria-label` or a `Tooltip` with `label`. */
export function MenuTrigger({
  variant = 'secondary',
  onClick,
  onKeyDown,
  ref,
  ...props
}: MenuTriggerProps) {
  const { triggerId, listId, open, triggerRef, listRef, initialFocusRef } =
    useMenuContext('MenuTrigger');
  useImperativeHandle(ref, () => triggerRef.current!, [triggerRef]);

  return (
    <Button
      {...props}
      ref={triggerRef}
      id={triggerId}
      variant={variant}
      // Opens and closes without JavaScript, and makes this button the anchor of the menu.
      popoverTarget={listId}
      aria-haspopup="menu"
      aria-expanded={open}
      onClick={(event) => {
        onClick?.(event);
        // Enter, Space and screen readers produce a click with `detail` 0.
        initialFocusRef.current = event.detail === 0 ? 'first' : 'list';
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp'))
          return;
        event.preventDefault();
        initialFocusRef.current = event.key === 'ArrowDown' ? 'first' : 'last';
        if (!open) listRef.current?.showPopover({ source: event.currentTarget });
      }}
    />
  );
}

const itemsOf = (list: HTMLElement) =>
  Array.from(list.querySelectorAll<HTMLElement>('[role^="menuitem"]'));

/** From the keyboard, a menu that starts with options opens on the current one, as in a select. */
const currentOf = (item: HTMLElement | undefined) =>
  item?.closest('[role="group"]')?.querySelector<HTMLElement>('[aria-checked="true"]') ?? item;

/** Pause that ends the typed word. */
const TYPEAHEAD_TIMEOUT = 500;

export interface MenuListProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'id' | 'role' | 'popover'
> {
  /** Edge of the button that the menu aligns with. Flips when it does not fit. */
  align?: 'start' | 'end';
  /** Side of the button where it opens. Goes to the opposite one when it does not fit. */
  side?: FloatingSide;
}

/** The list of actions. The accessible name comes from the button; pass `aria-label` to change it. */
export function MenuList({
  align = 'start',
  side = 'bottom',
  className,
  ref,
  onToggle,
  onKeyDown,
  onPointerLeave,
  ...props
}: MenuListProps) {
  const { triggerId, listId, setOpen, triggerRef, listRef, initialFocusRef, close } =
    useMenuContext('MenuList');
  useImperativeHandle(ref, () => listRef.current!, [listRef]);

  const stopTrackingRef = useRef<(() => void) | null>(null);
  useEffect(() => () => stopTrackingRef.current?.(), []);
  const typedRef = useRef({ text: '', at: 0 });

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = itemsOf(event.currentTarget);
    const current = items.indexOf(document.activeElement as HTMLElement);
    const focusAt = (index: number) => {
      event.preventDefault();
      items.at(index % items.length)?.focus();
    };

    switch (event.key) {
      case 'ArrowDown':
        return focusAt(current + 1);
      case 'ArrowUp':
        return focusAt(Math.max(current, 0) - 1);
      case 'Home':
        return focusAt(0);
      case 'End':
        return focusAt(-1);
      case 'Tab':
        // No `preventDefault`: with the focus back on the button, Tab goes on from there.
        return close();
    }

    const isCharacter = event.key.length === 1 && event.key !== ' ';
    if (!isCharacter || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    const typed = typedRef.current;
    const expired = event.timeStamp - typed.at > TYPEAHEAD_TIMEOUT;
    typed.text = (expired ? '' : typed.text) + normalizeText(event.key);
    typed.at = event.timeStamp;

    // The same letter repeated goes through the items that start with it.
    const repeated = typed.text.split('').every((letter) => letter === typed.text[0]);
    const query = repeated ? typed.text[0]! : typed.text;
    const from = repeated ? current + 1 : Math.max(current, 0);
    const match = [...items.slice(from), ...items.slice(0, from)].find((item) =>
      normalizeText(item.textContent).startsWith(query),
    );
    match?.focus();
  };

  return (
    <div
      aria-labelledby={props['aria-label'] ? undefined : triggerId}
      {...props}
      ref={listRef}
      id={listId}
      role="menu"
      popover="auto"
      tabIndex={-1}
      onToggle={(event) => {
        onToggle?.(event);
        const list = event.currentTarget;
        const trigger = triggerRef.current;
        const isOpen = event.newState === 'open';
        setOpen(isOpen);
        stopTrackingRef.current?.();
        stopTrackingRef.current = null;

        if (isOpen) {
          if (trigger) stopTrackingRef.current = trackPosition(list, trigger);
          const initialFocus = initialFocusRef.current;
          const target =
            initialFocus !== 'list' &&
            currentOf(itemsOf(list).at(initialFocus === 'last' ? -1 : 0));
          (target || list).focus({ preventScroll: true });
          initialFocusRef.current = 'first';
        } else if (
          list.contains(document.activeElement) ||
          document.activeElement === document.body
        ) {
          // Closed with the focus in the menu: without this, it would be lost. The browser only
          // gives it back when the menu is not inside another popover.
          trigger?.focus({ preventScroll: true });
        }
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented) handleKeyDown(event);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        // On close, the pointer also "leaves": the focus has already returned to the button.
        if (event.currentTarget.contains(document.activeElement)) {
          event.currentTarget.focus({ preventScroll: true });
        }
      }}
      className={cx('azio-floating azio-raised azio-menu', className)}
      data-side={side}
      data-align={align}
    />
  );
}

export interface MenuItemProps extends Omit<
  ComponentPropsWithRef<'button'>,
  'type' | 'role' | 'tabIndex'
> {
  /** `danger` for destructive actions. The text has to say what happens. */
  variant?: 'default' | 'danger';
  /** Blocks the action, but the item can still be reached by keyboard and is read as unavailable. */
  disabled?: boolean;
}

/** An action. The menu closes after `onClick`; `event.preventDefault()` keeps it open. */
export function MenuItem(props: MenuItemProps) {
  return <ItemButton {...props} role="menuitem" />;
}

function ItemButton({
  variant = 'default',
  disabled = false,
  onClick,
  onPointerMove,
  className,
  ...props
}: MenuItemProps & { role: string }) {
  const { close } = useMenuContext('MenuItem');

  return (
    <button
      {...props}
      type="button"
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      onClick={(event) => {
        if (disabled) return;
        onClick?.(event);
        if (!event.defaultPrevented) close();
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (event.pointerType !== 'touch' && document.activeElement !== event.currentTarget) {
          event.currentTarget.focus({ preventScroll: true });
        }
      }}
      className={cx('azio-menu-item', className)}
      data-variant={variant}
    />
  );
}

interface MenuRadioContextValue {
  value: string | null;
  onValueChange: (value: string) => void;
}

const MenuRadioContext = createContext<MenuRadioContextValue | null>(null);

export interface MenuRadioGroupProps extends Omit<ComponentPropsWithRef<'div'>, 'role'> {
  /** The current option. Use `null` for none. */
  value: string | null;
  /** Called when another option is chosen. Update `value` in it. */
  onValueChange: (value: string) => void;
  /**
   * Text above the options, which also names the group. Leave it out when the options are all there is in
   * the menu: the button already says what they are.
   */
  label?: string;
}

/**
 * Options of a menu, with the current one marked. Choosing one applies it right away and closes the menu.
 *
 * ```tsx
 * <MenuList>
 *   <MenuRadioGroup label="Theme" value={theme} onValueChange={setTheme}>
 *     <MenuRadioItem value="light">Light</MenuRadioItem>
 *     <MenuRadioItem value="dark">Dark</MenuRadioItem>
 *   </MenuRadioGroup>
 * </MenuList>
 * ```
 */
export function MenuRadioGroup({
  value,
  onValueChange,
  label,
  children,
  ...props
}: MenuRadioGroupProps) {
  const labelId = useId();
  const context = useMemo(() => ({ value, onValueChange }), [value, onValueChange]);

  return (
    <MenuRadioContext value={context}>
      <div aria-labelledby={label === undefined ? undefined : labelId} {...props} role="group">
        {label !== undefined && (
          // `presentation`: a menu only has items, and the group already has this name.
          <div id={labelId} role="presentation" className="azio-menu-label">
            {label}
          </div>
        )}
        {children}
      </div>
    </MenuRadioContext>
  );
}

export interface MenuRadioItemProps extends Omit<MenuItemProps, 'value' | 'variant'> {
  value: string;
}

/** An option of a `MenuRadioGroup`. `event.preventDefault()` in `onClick` keeps the menu open. */
export function MenuRadioItem({ value, onClick, ...props }: MenuRadioItemProps) {
  const group = useContext(MenuRadioContext);
  if (!group) throw new Error('MenuRadioItem must be inside a MenuRadioGroup.');
  const checked = group.value === value;

  return (
    <ItemButton
      {...props}
      role="menuitemradio"
      aria-checked={checked}
      onClick={(event) => {
        onClick?.(event);
        if (!checked) group.onValueChange(value);
      }}
    />
  );
}

export type MenuSeparatorProps = ComponentPropsWithRef<'hr'>;

/** Line between groups of actions. */
export function MenuSeparator({ className, ...props }: MenuSeparatorProps) {
  return <hr {...props} className={cx('azio-menu-separator', className)} />;
}
