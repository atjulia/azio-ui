import { render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Button } from '../Button/index.js';
import { Input } from '../Input/index.js';
import { Dialog, DialogActions, DialogClose, DialogDescription, DialogTitle } from './Dialog.js';
import type { DialogProps } from './Dialog.js';

function Example({ children, ...props }: DialogProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Abrir</Button>
      <Dialog {...props} open={open} onClose={() => setOpen(false)}>
        <DialogTitle>Título</DialogTitle>
        <DialogDescription>Descrição.</DialogDescription>
        {children}
        <DialogActions>
          <DialogClose>Cancelar</DialogClose>
          <Button>Confirmar</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

const dialog = () => document.querySelector('dialog')!;
const button = (name: string) => screen.getByRole('button', { name });

/** Abre pelo teclado: no Safari, o clique não dá foco ao botão. */
async function open() {
  button('Abrir').focus();
  await userEvent.keyboard('{Enter}');
  await waitFor(() => expect(dialog()).toHaveAttribute('open'));
  await Promise.all(
    dialog()
      .getAnimations()
      .map((animation) => animation.finished),
  );
}

/** Tempo para um fechamento indevido acontecer, antes de afirmar que não aconteceu. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 100));

const clickAt = (x: number, y: number) =>
  userEvent.click(page.elementLocator(document.documentElement), {
    position: { x, y },
    force: true,
  });

describe('Dialog no navegador', () => {
  it('abre como modal, com o foco no primeiro botão', async () => {
    render(<Example />);
    await open();
    expect(dialog().matches(':modal')).toBe(true);
    expect(button('Cancelar')).toHaveFocus();
  });

  it('o elemento ao fundo não recebe foco enquanto está aberto', async () => {
    render(<Example />);
    const opener = button('Abrir');
    await open();
    for (let i = 0; i < 5; i++) {
      await userEvent.keyboard('{Tab}');
      expect(opener).not.toHaveFocus();
    }
    opener.focus();
    expect(opener).not.toHaveFocus();
  });

  it('Esc fecha, devolve o foco a quem abriu e permite reabrir', async () => {
    render(<Example />);
    await open();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(dialog()).not.toHaveAttribute('open'));
    expect(button('Abrir')).toHaveFocus();
    await open();
    expect(dialog()).toHaveAttribute('open');
  });

  it('desmontar aberto devolve o foco', async () => {
    function Unmounting() {
      const [mounted, setMounted] = useState(false);
      return (
        <>
          <Button onClick={() => setMounted(true)}>Abrir</Button>
          {mounted && (
            <Dialog open aria-label="Aviso">
              <Button onClick={() => setMounted(false)}>Remover</Button>
            </Dialog>
          )}
        </>
      );
    }
    render(<Unmounting />);
    button('Abrir').focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(button('Remover')).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(button('Abrir')).toHaveFocus());
  });

  it('trava a rolagem da página só enquanto aberto', async () => {
    render(<Example />);
    const overflow = () => getComputedStyle(document.documentElement).overflowY;
    expect(overflow()).toBe('visible');
    await open();
    expect(overflow()).toBe('hidden');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(overflow()).toBe('visible'));
  });

  it('conteúdo longo abre no início, com as ações visíveis', async () => {
    render(
      <Example>
        {Array.from({ length: 40 }, (_, i) => (
          <p key={i}>Parágrafo {i}</p>
        ))}
      </Example>,
    );
    await open();
    expect(dialog().scrollTop).toBe(0);
    expect(button('Cancelar').getBoundingClientRect().bottom).toBeLessThanOrEqual(
      dialog().getBoundingClientRect().bottom,
    );
  });

  it('campo focado nunca fica atrás do rodapé fixo', async () => {
    render(
      <Example>
        {Array.from({ length: 15 }, (_, i) => (
          <p key={i}>
            <Input aria-label={`Campo ${i}`} />
          </p>
        ))}
      </Example>,
    );
    await open();
    const footer = document.querySelector('.azio-dialog-actions')!;
    for (let i = 0; i < 15; i++) {
      const input = screen.getByRole('textbox', { name: `Campo ${i}` });
      expect(input).toHaveFocus();
      expect(input.getBoundingClientRect().bottom).toBeLessThan(footer.getBoundingClientRect().top);
      await userEvent.keyboard('{Tab}');
    }
  });

  describe.each([
    ['nativo', false],
    ['alternativo', true],
  ])('closedby %s', (_, withoutSupport) => {
    const original = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'closedBy');

    function setup() {
      if (!withoutSupport) return;
      // Simula um navegador sem o atributo: some a propriedade, e o valor não chega ao DOM.
      delete (HTMLDialogElement.prototype as { closedBy?: string }).closedBy;
      const setAttribute = Element.prototype.setAttribute;
      vi.spyOn(HTMLDialogElement.prototype, 'setAttribute').mockImplementation(function (
        this: HTMLDialogElement,
        name,
        value,
      ) {
        if (name !== 'closedby') setAttribute.call(this, name, value);
      });
    }

    afterEach(() => {
      vi.restoreAllMocks();
      if (original) Object.defineProperty(HTMLDialogElement.prototype, 'closedBy', original);
    });

    it('padrão: o clique no fundo não fecha', async () => {
      setup();
      render(<Example />);
      await open();
      await clickAt(5, 5);
      await settle();
      expect(dialog()).toHaveAttribute('open');
    });

    it('any: fecha com clique no fundo, mas não no espaço interno', async () => {
      setup();
      render(<Example closedby="any" />);
      await open();
      const box = dialog().getBoundingClientRect();
      await clickAt(box.left + 6, box.top + 6);
      await settle();
      expect(dialog()).toHaveAttribute('open');
      await clickAt(5, 5);
      await waitFor(() => expect(dialog()).not.toHaveAttribute('open'));
    });

    it('none: Esc repetido não fecha', async () => {
      setup();
      render(<Example closedby="none" />);
      await open();
      for (let i = 0; i < 3; i++) await userEvent.keyboard('{Escape}');
      await settle();
      expect(dialog()).toHaveAttribute('open');
    });
  });
});
