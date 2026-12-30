'use client';

import { useEffect, useId, useImperativeHandle, useRef } from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import './ErrorSummary.css';

export interface ErrorSummaryItem {
  /** The `id` passed to the `Field`, `Fieldset` or `RadioGroup` with the error. */
  fieldId: string;
  /** The same text as the `FieldError` of the field. */
  message: ReactNode;
}

export interface ErrorSummaryProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  /** What happened and what to do, such as "Fix 2 fields to continue". */
  title: ReactNode;
  /** Errors in the order of the fields on the screen. With an empty list, nothing is rendered. */
  errors: readonly ErrorSummaryItem[];
  /**
   * How many times the form was submitted. When it changes and there are errors, the summary gets
   * the focus. Update it together with `errors`: in async validation, only after the response.
   */
  submitCount: number;
}

/**
 * Moves the focus to the field. The native link does not work here: it would change the URL, which
 * interferes with hash routes, and leave the label off screen.
 */
function focusField(fieldId: string): boolean {
  const target = document.getElementById(fieldId);
  // A group does not get focus: it goes to its first control.
  const control =
    target instanceof HTMLFieldSetElement
      ? target.querySelector<HTMLElement>(':is(input, select, textarea, button):enabled')
      : target;
  if (!target || !control) return false;

  const name =
    target instanceof HTMLFieldSetElement
      ? target.querySelector('legend')
      : (target as HTMLInputElement).labels?.[0];
  // jsdom has no `scrollIntoView`.
  (name ?? control).scrollIntoView?.({ block: 'center' });
  control.focus({ preventScroll: true });
  return true;
}

/**
 * Lists the errors of a form after it is submitted, with a link to each field. Put it at the start
 * of the form and keep the `FieldError` in each field. It is worth it in long forms; with one or
 * two fields, moving the focus to the first error is enough.
 *
 * ```tsx
 * <ErrorSummary
 *   title="Fix 2 fields to continue"
 *   errors={[
 *     { fieldId: 'name', message: 'Enter the name.' },
 *     { fieldId: 'email', message: 'Enter a valid email.' },
 *   ]}
 *   submitCount={submitCount}
 * />
 * ```
 */
export function ErrorSummary({
  title,
  errors,
  submitCount,
  className,
  children,
  ref,
  ...props
}: ErrorSummaryProps) {
  const titleId = `azio-error-summary-${useId()}`;
  const summaryRef = useRef<HTMLDivElement>(null);
  const hasErrors = errors.length > 0;
  useImperativeHandle(ref, () => summaryRef.current!);

  // Only on submit: if the errors change while typing, the focus stays where it is.
  useEffect(() => {
    const summary = summaryRef.current;
    if (submitCount === 0 || !summary) return;
    summary.focus();
    // WebKit does not scroll to an element focused by code.
    summary.scrollIntoView?.({ block: 'nearest' });
  }, [submitCount]);

  if (!hasErrors) return null;

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      {...props}
      ref={summaryRef}
      tabIndex={-1}
      className={cx('azio-error-summary', className)}
    >
      <h2 id={titleId} className="azio-error-summary__title">
        {title}
      </h2>
      <ul className="azio-error-summary__list">
        {errors.map(({ fieldId, message }, index) => (
          // A field may have more than one error.
          <li key={`${fieldId} ${index}`}>
            <a
              href={`#${fieldId}`}
              className="azio-error-summary__link"
              onClick={(event) => {
                if (focusField(fieldId)) event.preventDefault();
              }}
            >
              {message}
            </a>
          </li>
        ))}
      </ul>
      {children}
    </div>
  );
}
