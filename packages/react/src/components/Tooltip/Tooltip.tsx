'use client';

import { cloneElement, useEffect, useId, useImperativeHandle, useState } from 'react';
import type { ComponentPropsWithRef, DOMAttributes, ReactElement, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import { trackPosition } from '../../utils/trackPosition.js';
import type { FloatingSide } from '../../utils/trackPosition.js';
import '../../styles/floating.css';
import './Tooltip.css';

/** Espera antes de mostrar no hover, para não piscar quando o ponteiro só passa. */
const SHOW_DELAY = 150;
/** Tempo para o ponteiro atravessar do elemento até o tooltip (WCAG 1.4.13). */
const HIDE_DELAY = 150;
/** Depois de um tooltip, o próximo abre sem espera durante este tempo. */
const SKIP_DELAY = 300;

/** Só um tooltip fica aberto por vez na página. */
let hideCurrent: (() => void) | null = null;
let lastHiddenAt = -Infinity;

type TriggerProps = DOMAttributes<HTMLElement> & {
  'aria-describedby'?: string | undefined;
  'aria-labelledby'?: string | undefined;
};

export interface TooltipProps extends Omit<
  ComponentPropsWithRef<'span'>,
  'content' | 'children' | 'id' | 'role' | 'popover'
> {
  /** Texto curto. Nada interativo: o tooltip não recebe foco. */
  content: ReactNode;
  /** Um único elemento focável, que repasse as props recebidas ao DOM. */
  children: ReactElement<TriggerProps>;
  /**
   * O que o texto é para o leitor de tela.
   * - `description` (padrão): complementa o nome do elemento.
   * - `label`: é o próprio nome. Use em botões só com ícone, no lugar de `aria-label`.
   */
  type?: 'description' | 'label';
  /** Lado preferido. Vai para o oposto quando não cabe. */
  side?: FloatingSide;
}

/** Abre e fecha um tooltip, com as esperas. Fora do React: nada disso muda a renderização. */
function createController() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let close: (() => void) | null = null;

  const hide = () => {
    clearTimeout(timer);
    close?.();
  };

  const show = (trigger: HTMLElement, tooltip: HTMLElement | null) => {
    clearTimeout(timer);
    if (close || !tooltip || !trigger.isConnected) return;
    // O tooltip cobriria o menu. E, ao fechar o menu, o navegador devolve o foco ao botão antes de
    // terminar: abrir outro popover nesse instante é um erro.
    if (trigger.matches('[aria-haspopup][aria-expanded="true"]')) return;

    hideCurrent?.();
    tooltip.showPopover({ source: trigger });
    const stopTracking = trackPosition(tooltip, trigger);

    // Na captura e cancelado: dentro de um Dialog, o primeiro Esc fecha só o tooltip.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      hide();
    };
    document.addEventListener('keydown', onKeyDown, true);

    close = () => {
      close = null;
      hideCurrent = null;
      lastHiddenAt = performance.now();
      document.removeEventListener('keydown', onKeyDown, true);
      stopTracking();
      if (tooltip.isConnected) tooltip.hidePopover();
    };
    hideCurrent = hide;
  };

  return {
    show,
    hide,
    showSoon(trigger: HTMLElement, tooltip: HTMLElement | null) {
      clearTimeout(timer);
      const skip = hideCurrent !== null || performance.now() - lastHiddenAt < SKIP_DELAY;
      if (skip) show(trigger, tooltip);
      else timer = setTimeout(() => show(trigger, tooltip), SHOW_DELAY);
    },
    hideSoon() {
      clearTimeout(timer);
      timer = setTimeout(hide, HIDE_DELAY);
    },
    keep: () => clearTimeout(timer),
  };
}

/**
 * Texto de apoio que aparece no hover e no foco do teclado. Não aparece no toque: nunca ponha nele
 * algo que a pessoa precise para concluir a tarefa. Botões com `disabled` não o mostram, porque
 * não recebem foco nem eventos.
 *
 * ```tsx
 * <Tooltip content="Copiar link" type="label">
 *   <Button variant="ghost"><CopyIcon /></Button>
 * </Tooltip>
 * ```
 */
export function Tooltip({
  content,
  children,
  type = 'description',
  side = 'top',
  className,
  ref,
  onPointerEnter,
  onPointerLeave,
  ...props
}: TooltipProps) {
  const id = `azio-tooltip-${useId()}`;
  const [controller] = useState(createController);
  // Em estado, e não em ref, porque os eventos vão para outro elemento via `cloneElement`.
  const [tooltip, setTooltip] = useState<HTMLSpanElement | null>(null);
  useImperativeHandle(ref, () => tooltip!, [tooltip]);
  useEffect(() => controller.hide, [controller]);

  const own = children.props;
  const trigger = cloneElement(children, {
    ...(type === 'label'
      ? { 'aria-labelledby': id }
      : { 'aria-describedby': cx(own['aria-describedby'], id) }),
    onPointerEnter: (event) => {
      own.onPointerEnter?.(event);
      if (event.pointerType !== 'touch') controller.showSoon(event.currentTarget, tooltip);
    },
    onPointerLeave: (event) => {
      own.onPointerLeave?.(event);
      // Quem chegou pelo teclado continua vendo o texto enquanto o foco estiver ali.
      if (!event.currentTarget.matches(':focus-visible')) controller.hideSoon();
    },
    onFocus: (event) => {
      own.onFocus?.(event);
      if (event.currentTarget.matches(':focus-visible'))
        controller.show(event.currentTarget, tooltip);
    },
    onBlur: (event) => {
      own.onBlur?.(event);
      controller.hide();
    },
    onPointerDown: (event) => {
      own.onPointerDown?.(event);
      controller.hide();
    },
    onClick: (event) => {
      own.onClick?.(event);
      controller.hide();
    },
  });

  return (
    <>
      {trigger}
      <span
        {...props}
        ref={setTooltip}
        id={id}
        role="tooltip"
        popover="manual"
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          controller.keep();
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          controller.hideSoon();
        }}
        className={cx('azio-floating azio-tooltip', className)}
        data-side={side}
        data-align="center"
      >
        {content}
      </span>
    </>
  );
}
