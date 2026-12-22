import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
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
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={cx('azio-button', className)}
      data-variant={variant}
      data-size={size}
    />
  );
}
