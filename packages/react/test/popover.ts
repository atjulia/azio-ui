import { vi } from 'vitest';

/**
 * jsdom does not implement `popover`. This stand-in covers only what the unit tests need: opening,
 * closing, the button with `popovertarget`, `beforetoggle` and the asynchronous `toggle` event. The top layer,
 * position and closing on an outside click belong to the browser and cannot be tested here.
 */
export function installPopoverStub() {
  // `trackPosition` does nothing when CSS does the positioning.
  vi.stubGlobal('CSS', { supports: () => true });

  const opened = new WeakSet<Element>();
  const toggle = (element: HTMLElement, open: boolean) => {
    if (opened.has(element) === open) return;
    const newState = open ? 'open' : 'closed';
    element.dispatchEvent(Object.assign(new Event('beforetoggle'), { newState }));
    if (open) opened.add(element);
    else opened.delete(element);
    // To jsdom, every `popover` is hidden, and what is hidden does not receive focus.
    element.style.display = open ? 'block' : '';
    queueMicrotask(() => element.dispatchEvent(Object.assign(new Event('toggle'), { newState })));
  };

  HTMLElement.prototype.showPopover = function () {
    toggle(this, true);
  };
  HTMLElement.prototype.hidePopover = function () {
    toggle(this, false);
  };
  // After React, as in the browser: the default action comes after the events.
  window.addEventListener('click', (event) => {
    const button = (event.target as Element).closest('[popovertarget]');
    const target = button && document.getElementById(button.getAttribute('popovertarget')!);
    if (target && !event.defaultPrevented) toggle(target, !opened.has(target));
  });

  return { isOpen: (element: Element) => opened.has(element) };
}
