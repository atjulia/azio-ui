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
import { trackPosition } from '../../utils/trackPosition.js';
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
  /** O que recebe o foco na próxima abertura. `list`: a lista, sem item em destaque. */
  initialFocusRef: RefObject<InitialFocus>;
  /** Fecha e devolve o foco ao botão. */
  close: () => void;
}

const MenuContext = createContext<MenuContextValue | null>(null);

function useMenuContext(component: string): MenuContextValue {
  const context = useContext(MenuContext);
  if (!context) throw new Error(`${component} precisa estar dentro de um Menu.`);
  return context;
}

export interface MenuProps {
  children: ReactNode;
}

/**
 * Botão que abre uma lista de ações. Para escolher um valor de formulário, use um select ou
 * `RadioGroup`; para navegação do site, use uma lista de links.
 *
 * ```tsx
 * <Menu>
 *   <MenuTrigger>Ações</MenuTrigger>
 *   <MenuList>
 *     <MenuItem onClick={rename}>Renomear</MenuItem>
 *     <MenuSeparator />
 *     <MenuItem variant="danger" onClick={remove}>Excluir</MenuItem>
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

/** Botão que abre o menu. Só com ícone, precisa de `aria-label` ou de um `Tooltip` com `label`. */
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
      // Abre e fecha sem JavaScript, e faz deste botão a âncora do menu.
      popoverTarget={listId}
      aria-haspopup="menu"
      aria-expanded={open}
      onClick={(event) => {
        onClick?.(event);
        // Enter, Espaço e leitores de tela geram um clique com `detail` 0.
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

/** Sem acentos nem maiúsculas, para a busca por digitação. */
const normalize = (text: string | null) =>
  (text ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase();

const itemsOf = (list: HTMLElement) =>
  Array.from(list.querySelectorAll<HTMLElement>('[role="menuitem"]'));

/** Pausa que encerra a palavra digitada. */
const TYPEAHEAD_TIMEOUT = 500;

export interface MenuListProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'id' | 'role' | 'popover'
> {
  /** Borda do botão com que o menu se alinha. Inverte quando não cabe. */
  align?: 'start' | 'end';
}

/** A lista de ações. O nome acessível vem do botão; passe `aria-label` para trocá-lo. */
export function MenuList({
  align = 'start',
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
        // Sem `preventDefault`: com o foco de volta no botão, o Tab segue dali.
        return close();
    }

    const isCharacter = event.key.length === 1 && event.key !== ' ';
    if (!isCharacter || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    const typed = typedRef.current;
    const expired = event.timeStamp - typed.at > TYPEAHEAD_TIMEOUT;
    typed.text = (expired ? '' : typed.text) + normalize(event.key);
    typed.at = event.timeStamp;

    // A mesma letra repetida percorre os itens que começam com ela.
    const repeated = typed.text.split('').every((letter) => letter === typed.text[0]);
    const query = repeated ? typed.text[0]! : typed.text;
    const from = repeated ? current + 1 : Math.max(current, 0);
    const match = [...items.slice(from), ...items.slice(0, from)].find((item) =>
      normalize(item.textContent).startsWith(query),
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
            initialFocus !== 'list' && itemsOf(list).at(initialFocus === 'last' ? -1 : 0);
          (target || list).focus({ preventScroll: true });
          initialFocusRef.current = 'first';
        } else if (document.activeElement === document.body) {
          // Fechado com o foco no menu: sem isto, ele se perderia.
          trigger?.focus({ preventScroll: true });
        }
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented) handleKeyDown(event);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        // Ao fechar, o ponteiro também "sai": o foco já voltou para o botão.
        if (event.currentTarget.contains(document.activeElement)) {
          event.currentTarget.focus({ preventScroll: true });
        }
      }}
      className={cx('azio-floating azio-raised azio-menu', className)}
      data-side="bottom"
      data-align={align}
    />
  );
}

export interface MenuItemProps extends Omit<
  ComponentPropsWithRef<'button'>,
  'type' | 'role' | 'tabIndex'
> {
  /** `danger` para ações destrutivas. O texto precisa dizer o que acontece. */
  variant?: 'default' | 'danger';
  /** Impede a ação, mas o item continua alcançável pelo teclado e é lido como indisponível. */
  disabled?: boolean;
}

/** Uma ação. O menu fecha depois do `onClick`; `event.preventDefault()` o mantém aberto. */
export function MenuItem({
  variant = 'default',
  disabled = false,
  onClick,
  onPointerMove,
  className,
  ...props
}: MenuItemProps) {
  const { close } = useMenuContext('MenuItem');

  return (
    <button
      {...props}
      type="button"
      role="menuitem"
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

export type MenuSeparatorProps = ComponentPropsWithRef<'hr'>;

/** Linha entre grupos de ações. */
export function MenuSeparator({ className, ...props }: MenuSeparatorProps) {
  return <hr {...props} className={cx('azio-menu-separator', className)} />;
}
