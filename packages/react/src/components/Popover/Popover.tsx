'use client';

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ComponentPropsWithRef, ReactNode, RefObject } from 'react';
import { cx } from '../../utils/cx.js';
import { useRegister } from '../../utils/useRegister.js';
import { trackPosition } from '../../utils/trackPosition.js';
import type { FloatingAlign, FloatingSide } from '../../utils/trackPosition.js';
import { Button } from '../Button/index.js';
import type { ButtonProps } from '../Button/index.js';
import { IconButton } from '../IconButton/index.js';
import '../../styles/floating.css';
import '../../styles/raised.css';
import './Popover.css';

interface PopoverContextValue {
  triggerId: string;
  contentId: string;
  titleId: string;
  descriptionId: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  hasTitle: boolean;
  setHasTitle: (present: boolean) => void;
  hasDescription: boolean;
  setHasDescription: (present: boolean) => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
}

const PopoverContext = createContext<PopoverContextValue | null>(null);

function usePopoverContext(component: string): PopoverContextValue {
  const context = useContext(PopoverContext);
  if (!context) throw new Error(`${component} must be inside a Popover.`);
  return context;
}

export interface PopoverProps {
  children: ReactNode;
}

/**
 * Button that opens a small panel next to it, without blocking the page: filters, details, a short
 * form. For a list of actions, use `Menu`; for a text that explains a control, `Tooltip`.
 *
 * ```tsx
 * <Popover>
 *   <PopoverTrigger>Filters</PopoverTrigger>
 *   <PopoverContent>
 *     <PopoverHeader>
 *       <PopoverTitle>Filters</PopoverTitle>
 *       <PopoverDescription>They apply to every list.</PopoverDescription>
 *     </PopoverHeader>
 *     …
 *     <PopoverFooter><PopoverClose>Done</PopoverClose></PopoverFooter>
 *   </PopoverContent>
 * </Popover>
 * ```
 */
export function Popover({ children }: PopoverProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [hasTitle, setHasTitle] = useState(false);
  const [hasDescription, setHasDescription] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const context = useMemo<PopoverContextValue>(
    () => ({
      triggerId: `azio-popover-${id}-trigger`,
      contentId: `azio-popover-${id}-content`,
      titleId: `azio-popover-${id}-title`,
      descriptionId: `azio-popover-${id}-description`,
      open,
      setOpen,
      hasTitle,
      setHasTitle,
      hasDescription,
      setHasDescription,
      triggerRef,
      contentRef,
    }),
    [id, open, hasTitle, hasDescription],
  );

  return <PopoverContext value={context}>{children}</PopoverContext>;
}

export type PopoverTriggerProps = Omit<ButtonProps, 'id' | 'type' | 'popoverTarget'>;

/** Button that opens the panel, and names it. With only an icon, it needs an `aria-label`. */
export function PopoverTrigger({ variant = 'secondary', ref, ...props }: PopoverTriggerProps) {
  const { triggerId, contentId, open, triggerRef } = usePopoverContext('PopoverTrigger');
  useImperativeHandle(ref, () => triggerRef.current!, [triggerRef]);

  return (
    <Button
      {...props}
      ref={triggerRef}
      id={triggerId}
      variant={variant}
      // Opens and closes without JavaScript, and makes this button the anchor of the panel.
      popoverTarget={contentId}
      aria-haspopup="dialog"
      aria-expanded={open}
    />
  );
}

export interface PopoverContentProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'id' | 'role' | 'popover'
> {
  /** Side of the button where it opens. Goes to the opposite one when it does not fit. */
  side?: FloatingSide;
  /** Edge of the button the panel aligns with. Flips when it does not fit. */
  align?: FloatingAlign;
  /** Width. On small screens, it takes what is available. */
  size?: 'sm' | 'md' | 'lg';
}

/**
 * The panel. Its accessible name comes from the `PopoverTitle` or, without one, from the button;
 * pass `aria-label` to change it. It closes with Esc, a click outside, or when the focus leaves it.
 */
export function PopoverContent({
  side = 'bottom',
  align = 'start',
  size = 'md',
  className,
  ref,
  onToggle,
  onBlur,
  ...props
}: PopoverContentProps) {
  const {
    triggerId,
    contentId,
    titleId,
    descriptionId,
    hasTitle,
    hasDescription,
    setOpen,
    triggerRef,
    contentRef,
  } = usePopoverContext('PopoverContent');
  useImperativeHandle(ref, () => contentRef.current!, [contentRef]);

  const stopTrackingRef = useRef<(() => void) | null>(null);
  useEffect(() => () => stopTrackingRef.current?.(), []);

  return (
    <div
      aria-labelledby={props['aria-label'] ? undefined : hasTitle ? titleId : triggerId}
      aria-describedby={hasDescription ? descriptionId : undefined}
      {...props}
      ref={contentRef}
      id={contentId}
      role="dialog"
      popover="auto"
      tabIndex={-1}
      onToggle={(event) => {
        onToggle?.(event);
        // React bubbles `toggle`: a Menu or an Accordion inside must not count as this panel.
        if (event.target !== event.currentTarget) return;
        const content = event.currentTarget;
        const trigger = triggerRef.current;
        const isOpen = event.newState === 'open';
        setOpen(isOpen);
        stopTrackingRef.current?.();
        stopTrackingRef.current = null;

        if (isOpen) {
          if (trigger) stopTrackingRef.current = trackPosition(content, trigger);
          // The panel itself: the screen reader says its name, and no keyboard pops up on touch.
          if (!content.contains(document.activeElement)) content.focus({ preventScroll: true });
        } else if (
          content.contains(document.activeElement) ||
          document.activeElement === document.body
        ) {
          // Closed with the focus inside: without this, it would be lost.
          trigger?.focus({ preventScroll: true });
        }
      }}
      onBlur={(event) => {
        onBlur?.(event);
        const next = event.relatedTarget;
        // Without `next`, the focus went to nothing: a click on text, or another window.
        if (!next || event.currentTarget.contains(next) || next === triggerRef.current) return;
        event.currentTarget.hidePopover();
      }}
      className={cx('azio-floating azio-raised azio-popover', className)}
      data-side={side}
      data-align={align}
      data-size={size}
    />
  );
}

export type PopoverHeaderProps = ComponentPropsWithRef<'div'>;

/** The title, a short description and, if you want, a `PopoverClose` with `label`. */
export function PopoverHeader({ className, ...props }: PopoverHeaderProps) {
  return <div {...props} className={cx('azio-popover-header', className)} />;
}

export type PopoverTitleProps = ComponentPropsWithRef<'h2'>;

/** The accessible name of the panel. */
export function PopoverTitle({ className, children, ...props }: PopoverTitleProps) {
  const { titleId, setHasTitle } = usePopoverContext('PopoverTitle');
  useRegister(setHasTitle);
  return (
    <h2 {...props} id={titleId} className={cx('azio-popover-title', className)}>
      {children}
    </h2>
  );
}

export type PopoverDescriptionProps = ComponentPropsWithRef<'p'>;

/** Read together with the title when the panel opens. Keep it short. */
export function PopoverDescription({ className, ...props }: PopoverDescriptionProps) {
  const { descriptionId, setHasDescription } = usePopoverContext('PopoverDescription');
  useRegister(setHasDescription);
  return <p {...props} id={descriptionId} className={cx('azio-popover-description', className)} />;
}

export type PopoverFooterProps = ComponentPropsWithRef<'div'>;

/** Buttons of the panel, at the end. */
export function PopoverFooter({ className, ...props }: PopoverFooterProps) {
  return <div {...props} className={cx('azio-popover-footer', className)} />;
}

export interface PopoverCloseProps extends ButtonProps {
  /** Makes it an icon button, with this accessible name. For the close button in the header. */
  label?: string;
}

/** Button that closes the panel. `event.preventDefault()` in `onClick` keeps it open. */
export function PopoverClose({
  label,
  variant,
  size = 'sm',
  onClick,
  ...props
}: PopoverCloseProps) {
  const { contentRef, triggerRef } = usePopoverContext('PopoverClose');
  const handleClick: ButtonProps['onClick'] = (event) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    contentRef.current?.hidePopover();
    triggerRef.current?.focus({ preventScroll: true });
  };

  return label === undefined ? (
    <Button {...props} size={size} variant={variant ?? 'secondary'} onClick={handleClick} />
  ) : (
    <IconButton
      {...props}
      size={size}
      label={label}
      variant={variant ?? 'ghost'}
      onClick={handleClick}
    />
  );
}
