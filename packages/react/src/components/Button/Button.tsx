import type { ComponentPropsWithRef, MouseEvent } from 'react';
import { cx } from '../../utils/cx.js';
import { Spinner } from '../Spinner/Spinner.js';
import './Button.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  /**
   * Ênfase visual.
   * - `primary`: a ação principal do contexto. Use no máximo um por região.
   * - `secondary`: ações alternativas.
   * - `ghost`: ações de baixa ênfase, como em barras de ferramentas.
   * - `danger`: ação principal destrutiva, como confirmar uma exclusão. O texto do botão
   *   precisa dizer o que acontece: a cor sozinha não informa.
   */
  variant?: ButtonVariant;
  /** Altura e espaçamento. Todos os tamanhos respeitam a área de toque mínima do WCAG 2.2. */
  size?: ButtonSize;
  /**
   * A ação está em andamento: mostra um Spinner no lugar do conteúdo e ignora cliques e envios do
   * formulário. O botão mantém a largura, o nome acessível e, ao contrário de `disabled`, o foco.
   * O leitor de tela não é avisado do resultado: anuncie-o em um elemento com `role="status"`.
   */
  loading?: boolean;
}

/** Cancela também o envio do formulário, inclusive o disparado por Enter em um campo. */
function ignoreClick(event: MouseEvent) {
  event.preventDefault();
  event.stopPropagation();
}

/**
 * Dispara uma ação. Para navegar, use um link: botão e link têm semânticas diferentes
 * para leitores de tela e teclado.
 *
 * `type` é `"button"` por padrão (o padrão do HTML, `"submit"`, causa envios acidentais
 * de formulário). Passe `type="submit"` explicitamente quando for o caso.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      // Só durante o carregamento: sem função própria, o Button pode vir de um Server Component.
      {...(loading && { 'aria-disabled': true, onClick: ignoreClick })}
      type={type}
      className={cx('azio-button', className)}
      data-variant={variant}
      data-size={size}
      data-loading={loading || undefined}
    >
      {children}
      {loading && <Spinner className="azio-button__spinner" />}
    </button>
  );
}
