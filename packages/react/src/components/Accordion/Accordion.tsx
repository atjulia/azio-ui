'use client';

import { createContext, useContext, useId } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import { isFirstInvalid, summaries } from '../../utils/validity.js';
import './Accordion.css';

/** `name` shared by the items, which makes the browser keep only one open. */
const AccordionContext = createContext<string | undefined>(undefined);

export interface AccordionProps extends ComponentPropsWithRef<'div'> {
  /**
   * Opening an item closes the others. Avoid it when people may want to compare content: closing
   * something they opened gets in the way.
   */
  exclusive?: boolean;
}

/**
 * Sections that open and close, built on the native `<details>`: keyboard, screen reader and find
 * in page support come from the browser. Do not hide here something that everyone needs.
 *
 * ```tsx
 * <Accordion>
 *   <AccordionItem open>
 *     <AccordionTitle>How do I cancel?</AccordionTitle>
 *     <AccordionContent>In Settings, choose Plan.</AccordionContent>
 *   </AccordionItem>
 * </Accordion>
 * ```
 */
export function Accordion({ exclusive = false, className, ...props }: AccordionProps) {
  const name = useId();
  return (
    <AccordionContext value={exclusive ? name : undefined}>
      <div {...props} className={cx('azio-accordion', className)} />
    </AccordionContext>
  );
}

export interface AccordionItemProps extends Omit<ComponentPropsWithRef<'details'>, 'name'> {
  /**
   * Opens or closes the item when it changes. People can still toggle it; to keep track, use
   * `onToggle` and read `event.currentTarget.open`.
   */
  open?: boolean;
}

/** A section. Also works alone, outside an `Accordion`. */
export function AccordionItem({ className, onInvalidCapture, ...props }: AccordionItemProps) {
  const name = useContext(AccordionContext);
  return (
    <details
      {...props}
      name={name}
      // On submit, the browser says nothing about a field that is hidden, and does not send the form.
      onInvalidCapture={(event) => {
        onInvalidCapture?.(event);
        const field = event.target as HTMLInputElement;
        if (event.currentTarget.open || !isFirstInvalid(field)) return;
        event.currentTarget.open = true;
        // It can only have the focus once the opening has started, which is in the second frame.
        if (!summaries.has(field.form!))
          requestAnimationFrame(() => requestAnimationFrame(() => field.focus()));
      }}
      className={cx('azio-accordion-item', className)}
    />
  );
}

export type AccordionTitleProps = ComponentPropsWithRef<'summary'>;

/** What opens the section. Must be the first child of `AccordionItem`, with no links or buttons. */
export function AccordionTitle({ className, children, ...props }: AccordionTitleProps) {
  return (
    <summary {...props} className={cx('azio-accordion-title', className)}>
      {children}
      <svg
        aria-hidden="true"
        className="azio-accordion-title__icon"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 6l4 4 4-4" />
      </svg>
    </summary>
  );
}

export type AccordionContentProps = ComponentPropsWithRef<'div'>;

export function AccordionContent({ className, ...props }: AccordionContentProps) {
  return <div {...props} className={cx('azio-accordion-content', className)} />;
}
