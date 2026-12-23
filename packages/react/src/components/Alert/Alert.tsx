import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import '../../styles/tone.css';
import './Alert.css';

export type AlertVariant = 'neutral' | 'success' | 'warning' | 'danger';

export interface AlertProps extends ComponentPropsWithRef<'div'> {
  /** Define a cor e o ícone. O texto precisa fazer sentido sem eles. */
  variant?: AlertVariant;
}

const CIRCLE = <circle cx="8" cy="8" r="6.25" />;

const ICONS: Record<AlertVariant, ReactNode> = {
  neutral: (
    <>
      {CIRCLE}
      <path d="M8 7.5v3.25M8 5.25v.01" />
    </>
  ),
  success: (
    <>
      {CIRCLE}
      <path d="M5.5 8.25l1.75 1.75 3.25-3.75" />
    </>
  ),
  warning: <path d="M8 2.25L14.25 13.25H1.75zM8 6.75v2.75M8 11.25v.01" />,
  danger: (
    <>
      {CIRCLE}
      <path d="M8 5v3.5M8 10.75v.01" />
    </>
  ),
};

/**
 * Mensagem em destaque que fica na página, junto do conteúdo a que se refere.
 *
 * Por padrão, não é anunciado pelo leitor de tela: isso é certo quando ele já vem com a página. Se
 * aparecer depois de uma ação, passe `role="alert"` para um problema urgente. Para o resto, renderize
 * o Alert dentro de um elemento com `role="status"` que já estava na página.
 *
 * Para erros de um formulário, use `FieldError` e `ErrorSummary`.
 *
 * ```tsx
 * <Alert variant="warning">
 *   <AlertTitle>Seu plano vence amanhã</AlertTitle>
 *   Renove para não perder o acesso aos relatórios.
 * </Alert>
 * ```
 */
export function Alert({ variant = 'neutral', className, children, ...props }: AlertProps) {
  return (
    <div {...props} className={cx('azio-tone azio-alert', className)} data-variant={variant}>
      <svg
        aria-hidden="true"
        className="azio-alert__icon"
        width="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {ICONS[variant]}
      </svg>
      <div className="azio-alert__content">{children}</div>
    </div>
  );
}

export type AlertTitleProps = ComponentPropsWithRef<'p'>;

/** Título opcional. Não é um cabeçalho, para não alterar a estrutura de títulos da página. */
export function AlertTitle({ className, ...props }: AlertTitleProps) {
  return <p {...props} className={cx('azio-alert-title', className)} />;
}
