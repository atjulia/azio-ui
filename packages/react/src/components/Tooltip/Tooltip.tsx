'use client';

import { cloneElement, useEffect, useId, useImperativeHandle, useState } from 'react';
import type { ComponentPropsWithRef, DOMAttributes, ReactElement, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import { trackPosition } from '../../utils/trackPosition.js';
import type { FloatingSide } from '../../utils/trackPosition.js';
import '../../styles/floating.css';
import './Tooltip.css';

/** Wait before showing on hover, to avoid a flash when the pointer is only passing by. */
const SHOW_DELAY = 150;
/** Time for the pointer to cross from the element to the tooltip (WCAG 1.4.13). */
const HIDE_DELAY = 150;
/** After a tooltip, the next one opens without waiting during this time. */
const SKIP_DELAY = 300;

/** Only one tooltip is open at a time on the page. */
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
  /** Short text. Nothing interactive: the tooltip does not get focus. */
  content: ReactNode;
  /** A single focusable element that passes the props it receives on to the DOM. */
  children: ReactElement<TriggerProps>;
  /**
   * What the text is to the screen reader.
   * - `description` (default): adds to the name of the element.
   * - `label`: it is the name itself. Use it on icon-only buttons, instead of `aria-label`.
   */
  type?: 'description' | 'label';
  /** Preferred side. Goes to the opposite one when it does not fit. */
  side?: FloatingSide;
}

/** Opens and closes a tooltip, with the waits. Outside React: none of this changes the rendering. */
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
    // The tooltip would cover the menu.
    if (trigger.matches('[popovertarget][aria-expanded="true"]')) return;

    hideCurrent?.();
    try {
      tooltip.showPopover({ source: trigger });
    } catch {
      // A menu that closes returns the focus to the button before finishing, and Chromium refuses to open
      // another popover at that moment. There is nothing to explain about a button that was just used.
      return;
    }
    const stopTracking = trackPosition(tooltip, trigger);

    // In the capture phase and canceled: inside a Dialog, the first Esc closes only the tooltip.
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
 * Supporting text that appears on hover and on keyboard focus. It does not appear on touch: never put
 * in it something people need to complete the task. Buttons with `disabled` do not show it, because
 * they get no focus or events.
 *
 * ```tsx
 * <Tooltip content="Copy link" type="label">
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
  // In state, not in a ref, because the events go to another element through `cloneElement`.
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
      // People who got here by keyboard keep seeing the text while the focus is there.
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
