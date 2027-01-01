'use client';

export type ToastVariant = 'neutral' | 'success' | 'warning' | 'danger';

export interface ToastAction {
  /** Short verb, such as "Undo". */
  label: string;
  /** The Toast closes right after. */
  onClick: () => void;
}

export interface ToastOptions {
  variant?: ToastVariant;
  /** It goes away with the Toast: what it does has to be possible in another way too. */
  action?: ToastAction;
  /** Stays on screen until it is closed. Only for what people cannot miss. */
  persistent?: boolean;
}

export interface ToastData extends ToastOptions {
  id: number;
  message: string;
  variant: ToastVariant;
  persistent: boolean;
  /** The screen reader has already received the text. */
  announced: boolean;
  /** Closed, but still on screen until the exit animation ends. */
  leaving: boolean;
}

// Outside React: `toast()` can be called from anywhere, such as a network response.
let toasts: readonly ToastData[] = [];
let nextId = 0;
const listeners = new Set<() => void>();

function update(next: readonly ToastData[]) {
  toasts = next;
  for (const listener of listeners) listener();
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const getToasts = () => toasts;

const EMPTY: readonly ToastData[] = [];
export const getServerToasts = () => EMPTY;

const patch = (id: number, changes: Partial<ToastData>) =>
  update(toasts.map((item) => (item.id === id ? { ...item, ...changes } : item)));

export const markAnnounced = (id: number) => patch(id, { announced: true });

/** Starts the exit. `Toaster` is what removes it, when the animation ends. */
export const dismissToast = (id: number) => patch(id, { leaving: true });

export const removeToast = (id: number) => update(toasts.filter((item) => item.id !== id));

export const clearToasts = () => update(EMPTY);

/**
 * Shows a temporary message and returns the function that closes it. Needs a `Toaster` on the page.
 *
 * Use it to confirm something the person just did. They may not see it: an error that needs fixing
 * goes in an `Alert` or in the field itself.
 *
 * ```tsx
 * toast('Changes saved.', { variant: 'success' });
 * toast('Project archived.', { action: { label: 'Undo', onClick: restore } });
 * ```
 */
export function toast(
  message: string,
  { variant = 'neutral', action, persistent = false }: ToastOptions = {},
): () => void {
  const id = nextId++;
  update([
    ...toasts,
    { id, message, variant, action, persistent, announced: false, leaving: false },
  ]);
  return () => dismissToast(id);
}
