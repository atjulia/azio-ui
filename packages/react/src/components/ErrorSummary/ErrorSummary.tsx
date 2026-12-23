'use client';

import { useEffect, useId, useImperativeHandle, useRef } from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import './ErrorSummary.css';

export interface ErrorSummaryItem {
  /** O `id` passado ao `Field`, `Fieldset` ou `RadioGroup` com erro. */
  fieldId: string;
  /** O mesmo texto do `FieldError` do campo. */
  message: ReactNode;
}

export interface ErrorSummaryProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  /** O que aconteceu e o que fazer, como "Corrija 2 campos para continuar". */
  title: ReactNode;
  /** Erros na ordem dos campos na tela. Com a lista vazia, nada é renderizado. */
  errors: readonly ErrorSummaryItem[];
  /**
   * Quantas vezes o formulário foi enviado. Quando muda e há erros, o resumo recebe o foco.
   * Atualize junto com `errors`: em validação assíncrona, só depois da resposta.
   */
  submitCount: number;
}

/**
 * Leva o foco ao campo. O link nativo não serve: ele mudaria a URL, o que interfere em rotas por
 * hash, e deixaria o rótulo fora da tela.
 */
function focusField(fieldId: string): boolean {
  const target = document.getElementById(fieldId);
  // Um grupo não recebe foco: vai para o primeiro controle dele.
  const control =
    target instanceof HTMLFieldSetElement
      ? target.querySelector<HTMLElement>(':is(input, select, textarea, button):enabled')
      : target;
  if (!target || !control) return false;

  const name =
    target instanceof HTMLFieldSetElement
      ? target.querySelector('legend')
      : (target as HTMLInputElement).labels?.[0];
  // O jsdom não tem `scrollIntoView`.
  (name ?? control).scrollIntoView?.({ block: 'center' });
  control.focus({ preventScroll: true });
  return true;
}

/**
 * Lista os erros de um formulário depois do envio, com um link para cada campo. Coloque-o no
 * início do formulário e mantenha o `FieldError` em cada campo. Vale a pena em formulários longos;
 * com um ou dois campos, basta levar o foco ao primeiro erro.
 *
 * ```tsx
 * <ErrorSummary
 *   title="Corrija 2 campos para continuar"
 *   errors={[
 *     { fieldId: 'nome', message: 'Informe o nome.' },
 *     { fieldId: 'email', message: 'Informe um e-mail válido.' },
 *   ]}
 *   submitCount={submitCount}
 * />
 * ```
 */
export function ErrorSummary({
  title,
  errors,
  submitCount,
  className,
  children,
  ref,
  ...props
}: ErrorSummaryProps) {
  const titleId = `azio-error-summary-${useId()}`;
  const summaryRef = useRef<HTMLDivElement>(null);
  const hasErrors = errors.length > 0;
  useImperativeHandle(ref, () => summaryRef.current!);

  // Só no envio: se os erros mudarem durante a digitação, o foco fica onde está.
  useEffect(() => {
    const summary = summaryRef.current;
    if (submitCount === 0 || !summary) return;
    summary.focus();
    // O WebKit não rola até um elemento focado por código.
    summary.scrollIntoView?.({ block: 'nearest' });
  }, [submitCount]);

  if (!hasErrors) return null;

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      {...props}
      ref={summaryRef}
      tabIndex={-1}
      className={cx('azio-error-summary', className)}
    >
      <h2 id={titleId} className="azio-error-summary__title">
        {title}
      </h2>
      <ul className="azio-error-summary__list">
        {errors.map(({ fieldId, message }) => (
          <li key={fieldId}>
            <a
              href={`#${fieldId}`}
              className="azio-error-summary__link"
              onClick={(event) => {
                if (focusField(fieldId)) event.preventDefault();
              }}
            >
              {message}
            </a>
          </li>
        ))}
      </ul>
      {children}
    </div>
  );
}
