/**
 * O jsdom não implementa `showModal`/`close`. Este substituto cobre só o que os testes de
 * unidade precisam: o atributo `open` e o evento `close` assíncrono, como no navegador. Foco,
 * Esc, fundo inerte e camada superior são do navegador e não são testáveis aqui.
 */
export function installDialogStub() {
  HTMLDialogElement.prototype.showModal = function () {
    if (this.open) throw new DOMException('já aberto', 'InvalidStateError');
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    if (!this.open) return;
    this.removeAttribute('open');
    queueMicrotask(() => this.dispatchEvent(new Event('close')));
  };
}
