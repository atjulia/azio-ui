/**
 * jsdom does not implement `showModal`/`close`. This stand-in covers only what the unit tests need:
 * the `open` attribute and the asynchronous `close` event, as in the browser. Focus, Esc, the inert
 * background and the top layer belong to the browser and cannot be tested here.
 */
export function installDialogStub() {
  HTMLDialogElement.prototype.showModal = function () {
    if (this.open) throw new DOMException('already open', 'InvalidStateError');
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    if (!this.open) return;
    this.removeAttribute('open');
    queueMicrotask(() => this.dispatchEvent(new Event('close')));
  };
}
