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
import type { ComponentPropsWithRef, PointerEvent, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import { useRegister } from '../../utils/useRegister.js';
import { Button } from '../Button/index.js';
import type { ButtonProps } from '../Button/index.js';
import { Dialog, DialogClose, DialogDescription, DialogTitle } from '../Dialog/index.js';
import type {
  DialogCloseProps,
  DialogDescriptionProps,
  DialogProps,
  DialogSize,
  DialogTitleProps,
} from '../Dialog/index.js';
import './Drawer.css';

interface DrawerContextValue {
  /** The question about unsaved changes is in place of the footer. */
  confirming: boolean;
  setHasConfirm: (present: boolean) => void;
  /** Asks before closing when needed. Returns whether it asked. */
  askBeforeClosing: () => boolean;
  keepEditing: () => void;
}

const DrawerContext = createContext<DrawerContextValue | null>(null);

function useDrawerContext(component: string): DrawerContextValue {
  const context = useContext(DrawerContext);
  if (!context) throw new Error(`${component} must be inside a Drawer.`);
  return context;
}

/** Esc belongs first to what is open inside the panel. The browser may not know every selector. */
const hasOpenLayer = (panel: Element) =>
  [':popover-open:not([popover="manual"])', 'select:open'].some((selector) => {
    try {
      return panel.querySelector(selector) !== null;
    } catch {
      return false;
    }
  });

export type DrawerSide = 'start' | 'end' | 'bottom';

export interface DrawerProps extends DialogProps {
  /**
   * Edge of the screen it comes from. `bottom` can also be dragged down to close, and suits short
   * content and phones.
   */
  side?: DrawerSide;
  /** Width, or the maximum height when `side` is `bottom`. */
  size?: DialogSize;
  /**
   * There are unsaved changes: closing with Esc, `DrawerClose` or a click on the backdrop shows
   * the `DrawerConfirm` first. Does not cover closing the browser tab.
   */
  confirmClose?: boolean;
  /**
   * What closes the panel besides its buttons. Unlike `Dialog`, a click on the backdrop closes it
   * by default, because `confirmClose` protects what was typed.
   */
  closedby?: DialogProps['closedby'];
}

/** How far down, in pixels, the panel has to be dragged to close. */
const DRAG_TO_CLOSE = 80;

/** Lets the pointer drag the panel down. Those who cannot drag have Esc and `DrawerClose`. */
function DragHandle({ onDismiss }: { onDismiss: (panel: HTMLDialogElement) => void }) {
  const startRef = useRef<number | null>(null);

  const finish = (event: PointerEvent<HTMLDivElement>, dismiss: boolean) => {
    if (startRef.current === null) return;
    const panel = event.currentTarget.closest('dialog')!;
    const distance = event.clientY - startRef.current;
    startRef.current = null;
    // Back to the CSS, which animates from where the panel is: to its place, or out of the screen.
    panel.style.transition = '';
    panel.style.translate = '';
    if (dismiss && distance > DRAG_TO_CLOSE) onDismiss(panel);
  };

  return (
    <div
      aria-hidden="true"
      className="azio-drawer__handle"
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        startRef.current = event.clientY;
        event.currentTarget.closest('dialog')!.style.transition = 'none';
      }}
      onPointerMove={(event) => {
        if (startRef.current === null) return;
        const distance = Math.max(0, event.clientY - startRef.current);
        event.currentTarget.closest('dialog')!.style.translate = `0 ${distance}px`;
      }}
      onPointerUp={(event) => finish(event, true)}
      onPointerCancel={(event) => finish(event, false)}
    />
  );
}

/**
 * Modal panel that slides in from an edge of the screen, to see or edit something without leaving
 * the page. On small screens, the ones from the sides take the whole screen. For a quick decision,
 * use `Dialog`.
 *
 * The header and the footer stay in place while the body scrolls. A `<form>` may go directly inside
 * the panel, around the body and the footer.
 *
 * ```tsx
 * <Drawer open={open} onClose={() => setOpen(false)} confirmClose={isDirty}>
 *   <DrawerHeader>
 *     <DrawerTitle>Edit</DrawerTitle>
 *     <DrawerDescription>Everyone on the team sees the changes.</DrawerDescription>
 *     <DrawerClose label="Close"><X /></DrawerClose>
 *   </DrawerHeader>
 *   <DrawerBody>…</DrawerBody>
 *   <DrawerFooter><Button onClick={save}>Save</Button></DrawerFooter>
 *   <DrawerConfirm message="Leave without saving?">
 *     <DrawerDiscard>Discard</DrawerDiscard>
 *     <DrawerKeepEditing>Keep editing</DrawerKeepEditing>
 *   </DrawerConfirm>
 * </Drawer>
 * ```
 */
export function Drawer({
  open,
  side = 'end',
  confirmClose = false,
  closedby = 'any',
  onCancel,
  onClose,
  onFocus,
  onKeyDown,
  className,
  children,
  ...props
}: DrawerProps) {
  const [asked, setAsked] = useState(false);
  const [hasConfirm, setHasConfirm] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  const lastFocusedRef = useRef<HTMLElement>(null);
  const shouldRestoreFocusRef = useRef(false);

  // Resets when it opens again, not when it closes: the footer would come back during the exit.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setAsked(false);
  }
  // Saved while the question was on screen.
  if (asked && open !== false && !confirmClose) setAsked(false);

  // Without a `DrawerConfirm`, blocking would leave no way out.
  const mustConfirm = confirmClose && hasConfirm;
  const confirming = asked && hasConfirm;

  useEffect(() => {
    if (confirming || !shouldRestoreFocusRef.current) return;
    shouldRestoreFocusRef.current = false;
    lastFocusedRef.current?.focus();
  }, [confirming]);

  const context = useMemo<DrawerContextValue>(
    () => ({
      confirming,
      setHasConfirm,
      askBeforeClosing: () => {
        if (mustConfirm) setAsked(true);
        return mustConfirm;
      },
      keepEditing: () => {
        shouldRestoreFocusRef.current = true;
        setAsked(false);
      },
    }),
    [confirming, mustConfirm],
  );

  return (
    <DrawerContext value={context}>
      <Dialog
        {...props}
        open={open}
        closedby={closedby}
        onCancel={(event) => {
          onCancel?.(event);
          // `cancel` also comes from a file input inside the panel.
          if (event.target !== event.currentTarget || event.defaultPrevented) return;
          if (context.askBeforeClosing()) event.preventDefault();
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key !== 'Escape' || event.defaultPrevented || !mustConfirm) return;
          if (closedby === 'none' || hasOpenLayer(event.currentTarget)) return;
          // A dialog opened from inside the panel handles its own Esc.
          if ((event.target as Element).closest('dialog') !== event.currentTarget) return;
          // Not left to `cancel`: Chrome ignores its `preventDefault` on repeated presses of Esc.
          event.preventDefault();
          if (confirming) context.keepEditing();
          else context.askBeforeClosing();
        }}
        onFocus={(event) => {
          onFocus?.(event);
          // A click on the backdrop focuses the panel itself: not a place to go back to.
          if (!confirming && event.target !== event.currentTarget) {
            lastFocusedRef.current = event.target;
          }
        }}
        onClose={(event) => {
          if (open === undefined) setAsked(false);
          onClose?.(event);
        }}
        className={cx('azio-drawer', className)}
        data-side={side}
      >
        {side === 'bottom' && closedby !== 'none' && (
          <DragHandle
            onDismiss={(panel) => {
              if (!context.askBeforeClosing()) panel.close();
            }}
          />
        )}
        {children}
      </Dialog>
    </DrawerContext>
  );
}

export type DrawerHeaderProps = ComponentPropsWithRef<'div'>;

/** Stays at the top: the title, a `DrawerDescription` and a `DrawerClose` with `label`. */
export function DrawerHeader({ className, ...props }: DrawerHeaderProps) {
  return <div {...props} className={cx('azio-drawer-header', className)} />;
}

export type DrawerTitleProps = DialogTitleProps;

/** The accessible name of the panel. Without it, pass `aria-label` to `Drawer`. */
export const DrawerTitle = DialogTitle;

export type DrawerDescriptionProps = DialogDescriptionProps;

/** Short text under the title, read together with it when the panel opens. */
export const DrawerDescription = DialogDescription;

export type DrawerBodyProps = ComponentPropsWithRef<'div'>;

export function DrawerBody({ className, ...props }: DrawerBodyProps) {
  return <div {...props} className={cx('azio-drawer-body', className)} />;
}

export type DrawerFooterProps = ComponentPropsWithRef<'div'>;

/** Stays at the bottom. Gives its place to `DrawerConfirm` when there is something to confirm. */
export function DrawerFooter({ className, hidden, ...props }: DrawerFooterProps) {
  const { confirming } = useDrawerContext('DrawerFooter');
  return (
    <div {...props} hidden={confirming || hidden} className={cx('azio-drawer-footer', className)} />
  );
}

export type DrawerCloseProps = DialogCloseProps;

/** Button that closes the panel, or asks first. With `label`, it is an icon button. */
export function DrawerClose({ onClick, ...props }: DrawerCloseProps) {
  const { askBeforeClosing } = useDrawerContext('DrawerClose');
  return (
    <DialogClose
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && askBeforeClosing()) event.preventDefault();
      }}
    />
  );
}

export interface DrawerConfirmProps extends ComponentPropsWithRef<'div'> {
  /** The question, read by the screen reader together with the first button. */
  message: ReactNode;
}

/** Appears in place of the footer when closing with `confirmClose`. Goes next to the footer. */
export function DrawerConfirm({ message, className, children, ...props }: DrawerConfirmProps) {
  const { confirming, setHasConfirm } = useDrawerContext('DrawerConfirm');
  useRegister(setHasConfirm);
  const id = `azio-drawer-${useId()}-message`;
  if (!confirming) return null;

  return (
    <div
      {...props}
      role="group"
      aria-labelledby={id}
      className={cx('azio-drawer-footer azio-drawer-confirm', className)}
    >
      <p id={id} className="azio-drawer-confirm__message">
        {message}
      </p>
      {children}
    </div>
  );
}

export type DrawerDiscardProps = ButtonProps;

/** Closes the panel without saving. The application throws the changes away in `onClose`. */
export function DrawerDiscard({ variant = 'danger', ...props }: DrawerDiscardProps) {
  return <DialogClose {...props} variant={variant} />;
}

export type DrawerKeepEditingProps = ButtonProps;

/** Receives the focus when the question appears, and gives it back to where it was. */
export function DrawerKeepEditing({
  variant = 'secondary',
  onClick,
  ref,
  ...props
}: DrawerKeepEditingProps) {
  const { keepEditing } = useDrawerContext('DrawerKeepEditing');
  const buttonRef = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => buttonRef.current!, []);
  useEffect(() => buttonRef.current?.focus(), []);

  return (
    <Button
      {...props}
      ref={buttonRef}
      variant={variant}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) keepEditing();
      }}
    />
  );
}
