'use client';

import { useLayoutEffect, useRef } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import { Button } from '../Button/index.js';
import {
  Dialog,
  DialogActions,
  DialogClose,
  DialogDescription,
  DialogTitle,
} from '../Dialog/index.js';
import type { DialogProps } from '../Dialog/index.js';
import './ConfirmDialog.css';

export interface ConfirmDialogProps extends Omit<DialogProps, 'title' | 'size' | 'role' | 'open'> {
  open: boolean;
  /** The question, with the name of what is affected: "Delete the Website project?". */
  title: ReactNode;
  /** Replaces the warning sign at the top. `null` removes it. */
  icon?: ReactNode;
  /** What will happen, and whether it can be undone. */
  description?: ReactNode;
  /** Say the action, not "Yes": "Delete project". */
  confirmLabel: ReactNode;
  cancelLabel: ReactNode;
  /**
   * The person confirmed. The dialog stays open: close it when the action is done. The fields in
   * `children` are in `new FormData(event.currentTarget)`.
   */
  onConfirm: (event: FormEvent<HTMLFormElement>) => void;
  /** The action is in progress. */
  loading?: boolean;
  /** Fields required to confirm, such as the password or the name of the project. */
  children?: ReactNode;
}

function WarningSign() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8.6 3.3 1.9 14.7A1.6 1.6 0 0 0 3.3 17h13.4a1.6 1.6 0 0 0 1.4-2.3L11.4 3.3a1.6 1.6 0 0 0-2.8 0ZM10 7.5v3.3M10 14h.01" />
    </svg>
  );
}

/**
 * Asks for confirmation before an action that destroys something. Without fields, the focus starts
 * on the cancel button. If the action can be undone, prefer doing it and offering to undo in a
 * `toast`.
 *
 * ```tsx
 * <ConfirmDialog
 *   open={open}
 *   onClose={() => setOpen(false)}
 *   title="Delete the Website project?"
 *   description="All of its files will be deleted. This cannot be undone."
 *   confirmLabel="Delete project"
 *   cancelLabel="Cancel"
 *   onConfirm={remove}
 * />
 * ```
 */
export function ConfirmDialog({
  open,
  title,
  icon = <WarningSign />,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  loading = false,
  children,
  className,
  ...props
}: ConfirmDialogProps) {
  const formRef = useRef<HTMLFormElement>(null);

  // The content stays mounted while closed: a password typed before must not still be there.
  useLayoutEffect(() => {
    if (!open) formRef.current?.reset();
  }, [open]);

  return (
    <Dialog
      {...props}
      open={open}
      role="alertdialog"
      size="sm"
      className={cx('azio-confirm-dialog', className)}
    >
      {icon && (
        <span aria-hidden="true" className="azio-confirm-dialog__icon">
          {icon}
        </span>
      )}
      <DialogTitle>{title}</DialogTitle>
      {description && <DialogDescription>{description}</DialogDescription>}
      <form
        ref={formRef}
        onSubmit={(event) => {
          event.preventDefault();
          onConfirm(event);
        }}
      >
        {children && <div className="azio-confirm-dialog__fields">{children}</div>}
        <DialogActions>
          <DialogClose>{cancelLabel}</DialogClose>
          <Button type="submit" variant="danger" loading={loading}>
            {confirmLabel}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
