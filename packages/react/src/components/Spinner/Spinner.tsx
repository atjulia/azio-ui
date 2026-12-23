import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import './Spinner.css';

export interface SpinnerProps extends Omit<ComponentPropsWithRef<'svg'>, 'children'> {
  /**
   * O que está carregando, como "Carregando pedidos". Obrigatório na prática quando não há texto
   * visível ao lado; com texto, omita, para o leitor de tela não repetir.
   */
  label?: string;
}

/**
 * Indica uma espera curta, sem duração conhecida. O tamanho e a cor acompanham o texto ao redor:
 * para mudá-los, use `font-size` e `color`.
 *
 * Ele não anuncia nada sozinho. Para avisar o leitor de tela, coloque-o com um texto dentro de um
 * elemento com `role="status"` que já estava na página.
 */
export function Spinner({ label, className, ...props }: SpinnerProps) {
  const accessibility = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };

  return (
    <svg
      {...props}
      {...accessibility}
      className={cx('azio-spinner', className)}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle className="azio-spinner__track" cx="8" cy="8" r="6" />
      <path d="M14 8a6 6 0 0 0-6-6" />
    </svg>
  );
}
