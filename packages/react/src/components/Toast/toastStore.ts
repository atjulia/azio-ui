'use client';

export type ToastVariant = 'neutral' | 'success' | 'warning' | 'danger';

export interface ToastAction {
  /** Verbo curto, como "Desfazer". */
  label: string;
  /** O Toast fecha em seguida. */
  onClick: () => void;
}

export interface ToastOptions {
  variant?: ToastVariant;
  /** Com uma ação, o Toast fica na tela até ser fechado. */
  action?: ToastAction;
}

export interface ToastData extends ToastOptions {
  id: number;
  message: string;
  variant: ToastVariant;
  /** O leitor de tela já recebeu o texto. */
  announced: boolean;
  /** Fechado, mas ainda na tela até a animação de saída terminar. */
  leaving: boolean;
}

// Fora do React: `toast()` pode ser chamado de qualquer lugar, como uma resposta de rede.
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

/** Começa a saída. Quem remove é o `Toaster`, quando a animação termina. */
export const dismissToast = (id: number) => patch(id, { leaving: true });

export const removeToast = (id: number) => update(toasts.filter((item) => item.id !== id));

export const clearToasts = () => update(EMPTY);

/**
 * Mostra uma mensagem temporária e devolve a função que a fecha. Precisa de um `Toaster` na página.
 *
 * Use para confirmar algo que a pessoa acabou de fazer. Ela pode não ver: um erro que exige
 * correção vai em um `Alert` ou no próprio campo.
 *
 * ```tsx
 * toast('Alterações salvas.', { variant: 'success' });
 * toast('Projeto arquivado.', { action: { label: 'Desfazer', onClick: restore } });
 * ```
 */
export function toast(
  message: string,
  { variant = 'neutral', action }: ToastOptions = {},
): () => void {
  const id = nextId++;
  update([...toasts, { id, message, variant, action, announced: false, leaving: false }]);
  return () => dismissToast(id);
}
