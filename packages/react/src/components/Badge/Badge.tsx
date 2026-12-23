import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import '../../styles/tone.css';
import './Badge.css';

export type BadgeVariant = 'neutral' | 'success' | 'warning' | 'danger';

export interface BadgeProps extends ComponentPropsWithRef<'span'> {
  /** Reforça o significado do texto. A cor sozinha não informa: escreva "Vencido", não "3". */
  variant?: BadgeVariant;
}

/**
 * Situação ou categoria de um item, em uma ou duas palavras. Não é interativo: para uma ação, use
 * `Button`.
 */
export function Badge({ variant = 'neutral', className, ...props }: BadgeProps) {
  return (
    <span {...props} className={cx('azio-tone azio-badge', className)} data-variant={variant} />
  );
}
