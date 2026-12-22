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
  if (!context) throw new Error(`${component} precisa estar dentro de um Dialog.`);
  return context;
}

export type DialogSize = 'sm' | 'md' | 'lg';

export interface DialogProps extends ComponentPropsWithRef<'dialog'> {
  /**
   * Abre o diálogo como modal (controlado). Atualize o estado em `onClose`. Sem esta prop, o
   * estado fica no DOM: abra com `ref.current.showModal()`.
   */
  open?: boolean;
  /**
   * Chamado depois que o diálogo fecha por ação da pessoa: Esc, `DialogClose`, clique no fundo
   * ou `<form method="dialog">`. No modo controlado, precisa levar `open` para `false`.
   */
  onClose?: ComponentPropsWithRef<'dialog'>['onClose'];
  /**
   * O que fecha o diálogo além dos botões.
   * - `closerequest` (padrão): Esc, ou o gesto de voltar no celular.
   * - `any`: também o clique no fundo. Evite em formulários: perde-se o que foi digitado.
   * - `none`: só os botões. Use quando a decisão é obrigatória, e ofereça sempre uma saída.
   */
  closedby?: 'any' | 'closerequest' | 'none';
  /** Largura máxima. Em telas menores, ocupa a largura disponível. */
  size?: DialogSize;
}

/**
 * Janela modal: interrompe a tarefa para uma decisão ou uma entrada curta. Usa o `<dialog>`
 * nativo, que prende o foco, bloqueia a página ao fundo e devolve o foco ao fechar.
 *
 * O foco inicial vai para o primeiro elemento focável. Em ações destrutivas, coloque o botão
 * de cancelar primeiro. Para confirmações urgentes, use `role="alertdialog"`.
 *
 * ```tsx
 * <Dialog open={open} onClose={() => setOpen(false)}>
 *   <DialogTitle>Excluir projeto?</DialogTitle>
 *   <DialogDescription>Esta ação não pode ser desfeita.</DialogDescription>
 *   <DialogActions>
 *     <DialogClose>Cancelar</DialogClose>
 *     <Button variant="danger" onClick={handleDelete}>Excluir</Button>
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

  // `open` não vai para o atributo: `<dialog open>` abre sem ser modal.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || open === undefined || open === dialog.open) return;
    if (open) dialog.showModal();
    else dialog.close();
  }, [open]);

  // Se for desmontado aberto, fechar antes devolve o foco a quem abriu.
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
          // O React propaga `close` de um diálogo aninhado; o pai não deve reagir.
          if (event.target !== event.currentTarget) return;
          // Fechado pela aplicação (`open` virou `false`), ou já reaberto quando o evento,
          // que é assíncrono, chegou (acontece no StrictMode): não foi ação da pessoa.
          if (open === false || event.currentTarget.open) return;
          onClose?.(event);
        }}
        onFocus={(event) => {
          onFocus?.(event);
          // O Safari não rola até um campo coberto pelo rodapé fixo (ver `scroll-margin` no CSS).
          // Só no foco visível: rolar no clique tiraria o alvo de baixo do cursor. O jsdom não
          // tem `scrollIntoView`.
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

export type DialogTitleProps = ComponentPropsWithRef<'h2'>;

/** Título do diálogo e seu nome acessível. Sem ele, passe `aria-label` ao `Dialog`. */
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

/** Texto lido junto com o título quando o diálogo abre. Mantenha curto. */
export function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  const { descriptionId, setHasDescription } = useDialogContext('DialogDescription');
  useRegister(setHasDescription);

  return <p {...props} id={descriptionId} className={cx('azio-dialog-description', className)} />;
}

export type DialogActionsProps = ComponentPropsWithRef<'div'>;

/** Botões do diálogo, alinhados ao fim. */
export function DialogActions({ className, ...props }: DialogActionsProps) {
  return <div {...props} className={cx('azio-dialog-actions', className)} />;
}

export type DialogCloseProps = ButtonProps;

/** Botão que fecha o diálogo. `event.preventDefault()` no `onClick` impede o fechamento. */
export function DialogClose({ variant = 'secondary', onClick, ...props }: DialogCloseProps) {
  const { close } = useDialogContext('DialogClose');

  return (
    <Button
      {...props}
      variant={variant}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) close();
      }}
    />
  );
}
