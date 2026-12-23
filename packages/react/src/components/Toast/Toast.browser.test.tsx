import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { pressTab } from '../../../test/keyboard.js';
import { transitionsSettled } from '../../../test/motion.js';
import { Dialog, DialogTitle } from '../Dialog/index.js';
import { Toaster } from './Toaster.js';
import type { ToastPosition } from './Toaster.js';
import { clearToasts, toast } from './toastStore.js';

const action = { label: 'Desfazer', onClick: () => {} };

function Example({ position, dialog = false }: { position?: ToastPosition; dialog?: boolean }) {
  return (
    <>
      <button>Página</button>
      <Toaster label="Notificações" closeLabel="Fechar" position={position} />
      <Dialog open={dialog}>
        <DialogTitle>Diálogo</DialogTitle>
      </Dialog>
    </>
  );
}

/** Tab de verdade: o foco por código não conta como teclado depois de um clique. */
const focusFront = () => {
  screen.getByRole('button', { name: 'Página' }).focus();
  return pressTab();
};
const item = (message: string) =>
  screen.getByText(message, { selector: '.azio-toast__message' }).closest('li')!;

afterEach(async () => {
  act(clearToasts);
  document.documentElement.dir = '';
  await page.viewport(800, 500);
});

describe('Toast no navegador', () => {
  it.each([
    ['top-end', 'ltr', { top: true, left: false }],
    ['top-end', 'rtl', { top: true, left: true }],
    ['bottom-start', 'ltr', { top: false, left: true }],
  ] as const)('fica no canto pedido: %s em %s', async (position, dir, expected) => {
    document.documentElement.dir = dir;
    render(<Example position={position} />);
    act(() => void toast('Salvo.'));
    await transitionsSettled();
    const box = item('Salvo.').getBoundingClientRect();
    expect(box.top < 50).toBe(expected.top);
    expect(window.innerHeight - box.bottom < 50).toBe(!expected.top);
    expect(box.left < 50).toBe(expected.left);
  });

  it('em tela estreita, fica embaixo e ocupa a largura', async () => {
    await page.viewport(360, 500);
    render(<Example />);
    act(() => void toast('Salvo.'));
    await transitionsSettled();
    const box = item('Salvo.').getBoundingClientRect();
    expect(window.innerHeight - box.bottom).toBeLessThan(50);
    expect(box.width).toBeGreaterThan(300);
  });

  it('não bloqueia cliques na página ao redor', () => {
    render(<Example />);
    act(() => void toast('Salvo.'));
    const region = screen.getByRole('region', { name: 'Notificações' }).getBoundingClientRect();
    const under = document.elementFromPoint(region.left + 2, region.top + 2);
    expect(under?.closest('.azio-toaster')).toBeNull();
  });

  it('não tira o foco da página; ao fechar, o foco segue para outro Toast e depois volta', async () => {
    render(<Example />);
    const origin = screen.getByRole('button', { name: 'Página' });
    origin.focus();
    act(() => {
      toast('Um', { action });
      toast('Dois', { action });
    });
    expect(origin).toHaveFocus();

    item('Dois').querySelector('button')!.focus();
    await userEvent.keyboard('{Escape}');
    expect(item('Um')).toContainElement(document.activeElement as HTMLElement);
    await userEvent.keyboard('{Escape}');
    expect(origin).toHaveFocus();
  });

  it('aparece à frente de um diálogo modal', async () => {
    const { rerender } = render(<Example />);
    rerender(<Example dialog />);
    const region = screen.getByRole('region', { name: 'Notificações', hidden: true });
    let reopened = false;
    region.addEventListener('beforetoggle', (event) => {
      reopened ||= event.newState === 'open';
    });
    act(() => void toast('Salvo.'));
    expect(reopened).toBe(true);
    expect(region.matches(':popover-open')).toBe(true);
  });

  it('ao fechar, sai animado, fora do alcance do teclado, e os outros deslizam', async () => {
    render(<Example />);
    act(() => void toast('Um', { action }));
    act(() => void toast('Dois', { action }));
    await transitionsSettled();
    const [first, second] = [item('Um'), item('Dois')];
    // Com a pilha aberta pelo foco.
    await focusFront();
    await transitionsSettled();
    await Promise.all(document.getAnimations().map(({ finished }) => finished));
    const top = second.getBoundingClientRect().top;

    await userEvent.click(second.querySelector('.azio-toast__close')!);
    expect(second.inert).toBe(true);
    await vi.waitFor(() => expect(second.isConnected).toBe(false));
    // Começou a deslizar: ainda não chegou ao lugar do que saiu.
    expect(first.getAnimations()).not.toHaveLength(0);
    await Promise.all(first.getAnimations().map(({ finished }) => finished));
    expect(first.getBoundingClientRect().top).toBeCloseTo(top, 0);
  });

  it.each([
    ['top-end', 1],
    ['bottom-end', -1],
  ] as const)(
    'em %s, os de trás mostram só a borda, e o foco abre a pilha',
    async (position, side) => {
      render(<Example position={position} />);
      for (const message of ['Um', 'Dois', 'Três']) act(() => void toast(message, { action }));
      await transitionsSettled();
      const edge = (message: string) => {
        const box = item(message).getBoundingClientRect();
        return side === 1 ? box.bottom : -box.top;
      };
      expect(edge('Dois') - edge('Três')).toBeCloseTo(8, 0);
      expect(edge('Um') - edge('Dois')).toBeCloseTo(8, 0);
      const box = item('Três').getBoundingClientRect();
      const top = document.elementFromPoint(box.left + 30, box.top + box.height / 2);
      expect(item('Três')).toContainElement(top as HTMLElement);

      await focusFront();
      expect(item('Três')).toContainElement(document.activeElement as HTMLElement);
      await transitionsSettled();
      await Promise.all(document.getAnimations().map(({ finished }) => finished));
      expect(edge('Dois') - edge('Três')).toBeGreaterThan(40);
      expect(item('Dois').querySelector('p')).toBeVisible();
    },
  );
});
