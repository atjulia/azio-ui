/** Why the browser refuses what is in a field: nothing in a required one, or something wrong. */
export type Failure = 'missing' | 'invalid';

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** `null` when the value is fine, or when the field does not take part, as a disabled one. */
export function failureOf(control: Control): Failure | null {
  if (!control.willValidate || control.validity.valid) return null;
  return control.validity.valueMissing || holders.has(control) ? 'missing' : 'invalid';
}

/** The checkboxes that hold the error of a required group, which the browser does not know about. */
const holders = new WeakMap<EventTarget, Element>();

/** Without a chosen checkbox, the first one refuses the form in the name of the group. */
export function requireChoice(group: Element, isRequired: boolean) {
  const boxes = Array.from(group.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'));
  const holder =
    isRequired && !boxes.some((box) => box.checked)
      ? boxes.find((box) => !box.matches(':disabled'))
      : undefined;
  for (const box of boxes) {
    if (box === holder) {
      holders.set(box, group);
      // Never shows: the group has a message of its own.
      box.setCustomValidity('missing');
    } else if (holders.get(box) === group) {
      holders.delete(box);
      box.setCustomValidity('');
    }
  }
}

/** The group that shows the error of this option, instead of the option itself. */
export const groupOf = (control: Element) =>
  holders.get(control) ??
  (control.matches('[type="radio"]') ? control.closest('[role="radiogroup"]') : null);

/** Where the focus goes in a group, which does not get it: the chosen option, or the first control. */
export const controlOf = (group: Element) =>
  group.querySelector<HTMLElement>('[type="radio"]:checked:enabled') ??
  group.querySelector<HTMLElement>(':is(input, select, textarea, button):enabled');

/** Forms with an `ErrorSummary` that finds the errors on its own: the focus goes to it. */
export const summaries = new WeakSet<HTMLFormElement>();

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
  if (!isFirstInvalid(control) || summaries.has(control.form!)) return;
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
