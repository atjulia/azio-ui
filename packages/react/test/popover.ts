import { vi } from 'vitest';

/**
 * O jsdom não implementa `popover`. Este substituto cobre só o que os testes de unidade precisam:
 * abrir, fechar, o botão com `popovertarget` e o evento `toggle` assíncrono. Camada superior, posição e
 * fechamento por clique fora são do navegador e não são testáveis aqui.
 */
export function installPopoverStub() {
  // `trackPosition` não age quando o CSS posiciona.
  vi.stubGlobal('CSS', { supports: () => true });

  const opened = new WeakSet<Element>();
  const toggle = (element: HTMLElement, open: boolean) => {
    if (opened.has(element) === open) return;
    if (open) opened.add(element);
    else opened.delete(element);
    // Para o jsdom, todo `popover` está oculto, e o que está oculto não recebe foco.
    element.style.display = open ? 'block' : '';
    const newState = open ? 'open' : 'closed';
    queueMicrotask(() => element.dispatchEvent(Object.assign(new Event('toggle'), { newState })));
  };

  HTMLElement.prototype.showPopover = function () {
    toggle(this, true);
  };
  HTMLElement.prototype.hidePopover = function () {
    toggle(this, false);
  };
  // Depois do React, como no navegador: a ação padrão vem depois dos eventos.
  window.addEventListener('click', (event) => {
    const button = (event.target as Element).closest('[popovertarget]');
    const target = button && document.getElementById(button.getAttribute('popovertarget')!);
    if (target && !event.defaultPrevented) toggle(target, !opened.has(target));
  });

  return { isOpen: (element: Element) => opened.has(element) };
}
