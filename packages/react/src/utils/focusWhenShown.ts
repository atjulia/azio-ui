/** In milliseconds. Later than this, the focus would come as a surprise. */
const LIMIT = 1000;

/**
 * Moves the focus to a field whose section or tab has just been opened. The browser only accepts it once the
 * opening has started, and how many frames that takes depends on the device: this tries in each one, until
 * it does or the person goes somewhere else.
 */
export function focusWhenShown(control: HTMLElement, focus = () => control.focus()) {
  const before = document.activeElement;
  const end = performance.now() + LIMIT;
  const tryFocus = () => {
    if (document.activeElement !== before) return;
    focus();
    if (document.activeElement !== control && performance.now() < end)
      requestAnimationFrame(tryFocus);
  };
  requestAnimationFrame(tryFocus);
}
