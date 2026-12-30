/** Why the browser refuses what is in a field: nothing in a required one, or something wrong. */
export type Failure = 'missing' | 'invalid';

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** `null` when the value is fine, or when the field does not take part, as a disabled one. */
export function failureOf(control: Control): Failure | null {
  if (!control.willValidate || control.validity.valid) return null;
  return control.validity.valueMissing ? 'missing' : 'invalid';
}

/** Whether it is the first field with an error in the form, which is where the focus goes. */
export function isFirstInvalid(target: EventTarget) {
  const control = target as Control;
  // Also has buttons and groups, which are never invalid.
  const controls = Array.from(control.form?.elements ?? [control]) as Control[];
  return controls.find((other) => other.willValidate && !other.validity.valid) === control;
}

/**
 * For an `invalid` event whose message is on the page. Without the balloon of the browser, which would
 * repeat it in another language, the focus is up to us.
 */
export function replaceBalloon(event: Pick<Event, 'preventDefault' | 'target'>) {
  event.preventDefault();
  const control = event.target as Control;
  if (!isFirstInvalid(control)) return;
  control.focus();
  // WebKit does not scroll to an element focused by code. jsdom has no `scrollIntoView`.
  control.scrollIntoView?.({ block: 'nearest' });
}

/**
 * Leaving a field to press a button also shows its message, which would push the button from under the
 * pointer, and the click would be lost. This waits for it.
 */
export function afterClick(callback: () => void) {
  // The page is `:active` while anything in it is being pressed.
  if (!document.documentElement.matches(':active')) return callback();
  window.addEventListener('mouseup', () => setTimeout(callback), { capture: true, once: true });
}
