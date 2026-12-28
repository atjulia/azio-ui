import type { ComponentPropsWithRef } from 'react';
import type { CategoryColor } from '../../styles/category.js';
import { cx } from '../../utils/cx.js';
import '../../styles/category.css';
import './StepProgress.css';

export interface ProgressStep {
  /** Tamanho da etapa, em qualquer unidade. O trecho dela na linha é proporcional. */
  total: number;
  done: number;
  /** Destaca uma etapa que já começou, mas ainda não tem nada pronto. */
  active?: boolean;
}

export interface StepProgressProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'children' | 'color' | 'role' | 'aria-label' | 'aria-hidden'
> {
  steps: readonly ProgressStep[];
  /**
   * O progresso em palavras, como "4 de 14 tarefas". Omita só se esse texto já estiver ao lado: sem
   * ele, o leitor de tela ignora a linha.
   */
  label?: string;
  /** Sem ela, usa a cor de quem está em volta, como o `KanbanCard`, ou a de destaque. */
  color?: CategoryColor;
}

const isDone = ({ done, total }: ProgressStep) => total > 0 && done >= total;

/**
 * Progresso dividido em etapas: um ponto no começo de cada uma e outro no fim. Só mostra, não navega
 * entre etapas.
 *
 * ```tsx
 * <StepProgress label="4 de 6 tarefas" steps={[{ total: 3, done: 3 }, { total: 3, done: 1 }]} />
 * ```
 */
export function StepProgress({ steps, label, color, className, ...props }: StepProgressProps) {
  return (
    <div
      {...props}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      className={cx('azio-category azio-step-progress', className)}
      data-color={color}
    >
      {steps.map((step, index) => {
        const done = Math.min(Math.max(step.done, 0), step.total);
        const state = isDone(step) ? 'done' : done > 0 || step.active ? 'active' : undefined;
        return (
          // As etapas não têm identidade própria: a posição é o que as distingue.
          <span key={index} className="azio-step-progress__step" style={{ flexGrow: step.total }}>
            <span className="azio-step-progress__dot" data-state={state} />
            <span className="azio-step-progress__line">
              {done > 0 && <span className="azio-step-progress__done" style={{ flexGrow: done }} />}
              {done < step.total && (
                <span
                  className="azio-step-progress__rest"
                  style={{ flexGrow: step.total - done }}
                />
              )}
            </span>
          </span>
        );
      })}
      <span
        className="azio-step-progress__dot"
        data-state={steps.length > 0 && steps.every(isDone) ? 'done' : undefined}
      />
    </div>
  );
}
