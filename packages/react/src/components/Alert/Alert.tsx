import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { StatusIcon } from './StatusIcon.js';
import '../../styles/tone.css';
import './Alert.css';

export type AlertVariant = 'neutral' | 'success' | 'warning' | 'danger';

export interface AlertProps extends ComponentPropsWithRef<'div'> {
  /** Define a cor e o ícone. O texto precisa fazer sentido sem eles. */
  variant?: AlertVariant;
}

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
      <StatusIcon variant={variant} className="azio-alert__icon" />
      <div className="azio-alert__content">{children}</div>
    </div>
  );
}

export type AlertTitleProps = ComponentPropsWithRef<'p'>;

/** Título opcional. Não é um cabeçalho, para não alterar a estrutura de títulos da página. */
export function AlertTitle({ className, ...props }: AlertTitleProps) {
  return <p {...props} className={cx('azio-alert-title', className)} />;
}
