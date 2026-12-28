'use client';

import {
  createContext,
  useContext,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { useRegister } from '../../utils/useRegister.js';
import { Button } from '../Button/index.js';
import type { ButtonProps } from '../Button/index.js';
import { IconButton } from '../IconButton/index.js';
import { useClosedByFallback } from './useClosedByFallback.js';
import './Dialog.css';

interface DialogContextValue {
  titleId: string;
  descriptionId: string;
  setHasTitle: (present: boolean) => void;
  setHasDescription: (present: boolean) => void;
  close: () => void;
}

const DialogContext = createContext<DialogContextValue | null>(null);

function useDialogContext(component: string): DialogContextValue {
  const context = useContext(DialogContext);
  if (!context) throw new Error(`${component} must be inside a Dialog.`);
  return context;
}

export type DialogSize = 'sm' | 'md' | 'lg';

export interface DialogProps extends ComponentPropsWithRef<'dialog'> {
  /**
   * Opens the dialog as a modal (controlled). Update the state in `onClose`. Without this prop,
   * the state lives in the DOM: open it with `ref.current.showModal()`.
   */
  open?: boolean;
  /**
   * Called after the user closes the dialog: Esc, `DialogClose`, a click on the backdrop or
   * `<form method="dialog">`. In controlled mode, it has to set `open` to `false`.
   */
  onClose?: ComponentPropsWithRef<'dialog'>['onClose'];
  /**
   * What closes the dialog besides the buttons.
   * - `closerequest` (default): Esc, or the back gesture on a phone.
   * - `any`: also a click on the backdrop. Avoid it in forms: what was typed is lost.
   * - `none`: only the buttons. Use it when a decision is required, and always offer a way out.
   */
  closedby?: 'any' | 'closerequest' | 'none';
  /** Maximum width. On smaller screens, it takes the available width. */
  size?: DialogSize;
}

/**
 * A modal window: it interrupts the task for a decision or a short input. It uses the native
 * `<dialog>`, which traps the focus, blocks the page behind it and returns the focus on close.
 *
 * The initial focus goes to the first focusable element. In destructive actions, put the cancel
 * button first. For urgent confirmations, use `role="alertdialog"`.
 *
 * ```tsx
 * <Dialog open={open} onClose={() => setOpen(false)}>
 *   <DialogTitle>Delete project?</DialogTitle>
 *   <DialogDescription>This action cannot be undone.</DialogDescription>
 *   <DialogActions>
 *     <DialogClose>Cancel</DialogClose>
 *     <Button variant="danger" onClick={handleDelete}>Delete</Button>
 *   </DialogActions>
 * </Dialog>
 * ```
 */
export function Dialog({
  open,
  onClose,
  onFocus,
  closedby = 'closerequest',
  size = 'md',
  className,
  ref,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  ...props
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useImperativeHandle(ref, () => dialogRef.current!, []);
  useClosedByFallback(dialogRef, closedby);

  // `open` does not go to the attribute: `<dialog open>` opens without being modal.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || open === undefined || open === dialog.open) return;
    if (open) dialog.showModal();
    else dialog.close();
  }, [open]);

  // If it unmounts while open, closing it first returns the focus to the opener.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => dialog?.close();
  }, []);

  const id = useId();
  const titleId = `azio-dialog-${id}-title`;
  const descriptionId = `azio-dialog-${id}-description`;
  const [hasTitle, setHasTitle] = useState(false);
  const [hasDescription, setHasDescription] = useState(false);
  const context = useMemo<DialogContextValue>(
    () => ({
      titleId,
      descriptionId,
      setHasTitle,
      setHasDescription,
      close: () => dialogRef.current?.close(),
    }),
    [titleId, descriptionId],
  );

  return (
    <DialogContext value={context}>
      <dialog
        {...props}
        ref={dialogRef}
        closedby={closedby}
        aria-labelledby={ariaLabelledBy ?? (hasTitle ? titleId : undefined)}
        aria-describedby={cx(ariaDescribedBy, hasDescription && descriptionId) || undefined}
        onClose={(event) => {
          // React propagates `close` from a nested dialog; the parent must not react.
          if (event.target !== event.currentTarget) return;
          // Closed by the application (`open` became `false`), or already reopened when the event,
          // which is async, arrived (it happens in StrictMode): the user did not do it.
          if (open === false || event.currentTarget.open) return;
          onClose?.(event);
        }}
        onFocus={(event) => {
          onFocus?.(event);
          // Safari does not scroll to a field covered by the sticky footer (see `scroll-margin` in
          // the CSS). Only on visible focus: scrolling on click would move the target from under
          // the cursor. jsdom has no `scrollIntoView`.
          if (event.target !== event.currentTarget && event.target.matches(':focus-visible')) {
            event.target.scrollIntoView?.({ block: 'nearest' });
          }
        }}
        className={cx('azio-dialog', className)}
        data-size={size}
      />
    </DialogContext>
  );
}

export type DialogHeaderProps = ComponentPropsWithRef<'div'>;

/** Stays at the top while the content scrolls: the title and a `DialogClose` with `label`. */
export function DialogHeader({ className, ...props }: DialogHeaderProps) {
  return <div {...props} className={cx('azio-dialog-header', className)} />;
}

export type DialogTitleProps = ComponentPropsWithRef<'h2'>;

/** The title of the dialog and its accessible name. Without it, pass `aria-label` to `Dialog`. */
export function DialogTitle({ className, children, ...props }: DialogTitleProps) {
  const { titleId, setHasTitle } = useDialogContext('DialogTitle');
  useRegister(setHasTitle);

  return (
    <h2 {...props} id={titleId} className={cx('azio-dialog-title', className)}>
      {children}
    </h2>
  );
}

export type DialogDescriptionProps = ComponentPropsWithRef<'p'>;

/** Text read along with the title when the dialog opens. Keep it short. */
export function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  const { descriptionId, setHasDescription } = useDialogContext('DialogDescription');
  useRegister(setHasDescription);

  return <p {...props} id={descriptionId} className={cx('azio-dialog-description', className)} />;
}

export type DialogActionsProps = ComponentPropsWithRef<'div'>;

/** The buttons of the dialog, aligned to the end. */
export function DialogActions({ className, ...props }: DialogActionsProps) {
  return <div {...props} className={cx('azio-dialog-actions', className)} />;
}

export interface DialogCloseProps extends ButtonProps {
  /** Makes it an icon button, with this accessible name. For the close button in the header. */
  label?: string;
}

/** A button that closes the dialog. `event.preventDefault()` in `onClick` keeps it open. */
export function DialogClose({ label, variant, onClick, ...props }: DialogCloseProps) {
  const { close } = useDialogContext('DialogClose');
  const handleClick: ButtonProps['onClick'] = (event) => {
    onClick?.(event);
    if (!event.defaultPrevented) close();
  };

  return label === undefined ? (
    <Button {...props} variant={variant ?? 'secondary'} onClick={handleClick} />
  ) : (
    <IconButton {...props} label={label} variant={variant ?? 'ghost'} onClick={handleClick} />
  );
}
