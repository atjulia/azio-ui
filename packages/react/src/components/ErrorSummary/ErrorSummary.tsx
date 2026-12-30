'use client';

import { useCallback, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import { controlOf, failureOf, groupOf, summaries } from '../../utils/validity.js';
import { warn } from '../../utils/warn.js';
import './ErrorSummary.css';

export interface ErrorSummaryItem {
  /** The `id` passed to the `Field`, `Fieldset` or `RadioGroup` with the error. */
  fieldId: string;
  /** The same text as the `FieldError` of the field. */
  message: ReactNode;
}

interface ErrorSummaryBaseProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  /**
   * What happened and what to do, such as "Fix 2 fields to continue". As a function, it receives how
   * many errors there are.
   */
  title: ReactNode | ((count: number) => ReactNode);
}

interface AutomaticProps {
  errors?: undefined;
  /**
   * Only for the errors that take time to find, such as a name already in use, or with a form library,
   * which has its own `submitCount`. Change it along with the `invalid` of the fields, and the summary
   * reads them again.
   */
  submitCount?: number;
}

interface ControlledProps {
  /**
   * Errors in the order of the fields on the screen. With an empty list, nothing is rendered. Without
   * this prop, the summary finds them in the form.
   */
  errors: readonly ErrorSummaryItem[];
  /**
   * How many times the form was submitted. When it changes and there are errors, the summary gets
   * the focus. Update it together with `errors`: in async validation, only after the response.
   */
  submitCount: number;
}

export type ErrorSummaryProps = ErrorSummaryBaseProps & (AutomaticProps | ControlledProps);

/** Opens the tab and the sections where it is. Returns whether there was any. */
function reveal(element: HTMLElement) {
  let isHidden = false;
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (parent instanceof HTMLDetailsElement && !parent.open) {
      isHidden = true;
      parent.open = true;
    } else if (parent.hidden && parent.getAttribute('role') === 'tabpanel') {
      isHidden = true;
      document.getElementById(parent.getAttribute('aria-labelledby') ?? '')?.click();
    }
  }
  return isHidden;
}

/**
 * Moves the focus to the field. The native link does not work here: it would change the URL, which
 * interferes with hash routes, and leave the label off screen.
 */
function focusField(target: HTMLElement | null): boolean {
  // A group does not get focus: it goes to its first control.
  const control = target instanceof HTMLFieldSetElement ? controlOf(target) : target;
  if (!target || !control) return false;

  const name =
    target instanceof HTMLFieldSetElement
      ? target.querySelector('legend')
      : (target as HTMLInputElement).labels?.[0];
  const focus = () => {
    // jsdom has no `scrollIntoView`.
    (name ?? control).scrollIntoView?.({ block: 'center' });
    control.focus({ preventScroll: true });
  };
  // What was hidden can only have the focus once it has started to open, which is in the second frame.
  if (reveal(control)) requestAnimationFrame(() => requestAnimationFrame(focus));
  else focus();
  return true;
}

interface FoundError {
  element: HTMLElement;
  message: string;
}

/** The text of the label, without the `*` of a required field. */
function nameOf(element: HTMLElement) {
  const label =
    element instanceof HTMLFieldSetElement
      ? element.querySelector('legend')
      : (element as HTMLInputElement).labels?.[0];
  if (!label) return element.getAttribute('aria-label') ?? '';
  return Array.from(label.childNodes)
    .filter((node) => !(node instanceof Element && node.getAttribute('aria-hidden')))
    .map((node) => node.textContent)
    .join('')
    .trim();
}

/**
 * The messages that are on the page, in the order of the fields. Where the application has none for what
 * the browser refused, the one of the browser, with the name of the field, since it is only "Fill out this
 * field".
 */
function findErrors(form: HTMLFormElement, isRefused: boolean): FoundError[] {
  const errors: FoundError[] = [];
  const done = new Set<Element>();
  for (const element of Array.from(form.elements) as HTMLInputElement[]) {
    const owner = (groupOf(element) ?? element) as HTMLElement;
    if (done.has(owner)) continue;
    const messages = (owner.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .filter(Boolean)
      .map((id) => document.getElementById(id))
      .filter((node) => node?.classList.contains('azio-field-error'))
      .map((node) => node!.textContent);
    if (messages.length === 0 && isRefused && failureOf(element))
      messages.push([nameOf(owner), element.validationMessage].filter(Boolean).join(': '));
    if (messages.length > 0) done.add(owner);
    errors.push(...messages.map((message) => ({ element: owner, message })));
  }
  return errors;
}

/**
 * Lists the errors of a form after it is submitted, with a link to each field. Put it at the start
 * of the form and keep the `FieldError` in each field. It is worth it in long forms; with one or
 * two fields, moving the focus to the first error is enough.
 *
 * It finds the errors on its own: the ones that the browser refuses and the ones that the application
 * marked as `invalid`. The list stays the same until the next submit, so that nothing moves while a
 * field is being corrected.
 *
 * ```tsx
 * <form>
 *   <ErrorSummary title={(count) => `Fix ${count} fields to continue`} />
 *   <Field required>
 *     <Label>Name</Label>
 *     <Input name="name" />
 *     <FieldError when="missing">Enter the name.</FieldError>
 *   </Field>
 * </form>
 * ```
 *
 * With a form library, pass its `submitCount`, and turn off its own focus on the first error, such as
 * `shouldFocusError` in react-hook-form. A validation of your own can also give the list, with `errors`.
 */
export function ErrorSummary({
  title,
  errors: given,
  submitCount = 0,
  className,
  children,
  ref,
  ...props
}: ErrorSummaryProps) {
  const titleId = `azio-error-summary-${useId()}`;
  const summaryRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => summaryRef.current!);

  const isAutomatic = given === undefined;
  const markerRef = useRef<HTMLSpanElement>(null);
  const [form, setForm] = useState<HTMLFormElement | null>(null);
  const [found, setFound] = useState<{ errors: FoundError[]; count: number }>({
    errors: [],
    count: 0,
  });

  /** By the browser. With `noValidate`, it still knows what is wrong, but it is not who checks. */
  const isRefusedRef = useRef(false);
  const update = useCallback(() => {
    if (!form) return;
    const errors = findErrors(form, isRefusedRef.current);
    setFound(({ count }) => ({ errors, count: errors.length > 0 ? count + 1 : count }));
  }, [form]);

  // The marker leaves when the errors show, but the form is the same.
  useEffect(() => {
    const marker = markerRef.current;
    if (!isAutomatic || !marker) return;
    setForm(marker.closest('form'));
    if (process.env.NODE_ENV !== 'production' && !marker.closest('form'))
      warn('ErrorSummary has to be inside the form to find its errors, or receive `errors`.');
  }, [isAutomatic]);

  useEffect(() => {
    if (!isAutomatic || !form) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // There is one event for each field, and the messages show after it.
    const updateSoon = () => {
      clearTimeout(timer);
      timer = setTimeout(update);
    };
    const refuse = (event: Event) => {
      // The balloon of the browser would take the focus.
      event.preventDefault();
      isRefusedRef.current = true;
      updateSoon();
    };
    const submit = () => {
      isRefusedRef.current = false;
      updateSoon();
    };
    const reset = () => setFound(({ count }) => ({ errors: [], count }));

    summaries.add(form);
    form.addEventListener('invalid', refuse, true);
    form.addEventListener('submit', submit);
    form.addEventListener('reset', reset);
    return () => {
      clearTimeout(timer);
      summaries.delete(form);
      form.removeEventListener('invalid', refuse, true);
      form.removeEventListener('submit', submit);
      form.removeEventListener('reset', reset);
    };
  }, [isAutomatic, form, update]);

  useEffect(() => {
    if (!isAutomatic || submitCount === 0) return;
    const timer = setTimeout(update);
    return () => clearTimeout(timer);
  }, [isAutomatic, submitCount, update]);

  // Only on submit: if the errors change while typing, the focus stays where it is.
  const attempts = isAutomatic ? found.count : submitCount;
  useEffect(() => {
    const summary = summaryRef.current;
    if (attempts === 0 || !summary) return;
    summary.focus();
    // WebKit does not scroll to an element focused by code.
    summary.scrollIntoView?.({ block: 'nearest' });
  }, [attempts]);

  const errors = given
    ? given.map(({ fieldId, message }) => ({
        id: fieldId,
        message,
        getField: () => document.getElementById(fieldId),
      }))
    : found.errors.map(({ element, message }) => ({
        id: element.id,
        message,
        getField: () => element,
      }));
  if (errors.length === 0) return isAutomatic ? <span hidden ref={markerRef} /> : null;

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
        {typeof title === 'function' ? title(errors.length) : title}
      </h2>
      <ul className="azio-error-summary__list">
        {errors.map(({ id, message, getField }, index) => (
          // A field may have more than one error.
          <li key={`${id} ${index}`}>
            <a
              href={`#${id}`}
              className="azio-error-summary__link"
              onClick={(event) => {
                if (focusField(getField())) event.preventDefault();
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
