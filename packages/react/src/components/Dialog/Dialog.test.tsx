import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode, createRef, useState } from 'react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { installDialogStub } from '../../../test/dialog.js';
import { Button } from '../Button/index.js';
import { Dialog, DialogActions, DialogClose, DialogDescription, DialogTitle } from './Dialog.js';
import type { DialogProps } from './Dialog.js';

beforeAll(installDialogStub);

function Content({ onCancelClick }: { onCancelClick?: (event: React.MouseEvent) => void }) {
  return (
    <>
      <DialogTitle>Excluir projeto?</DialogTitle>
      <DialogDescription>Esta ação não pode ser desfeita.</DialogDescription>
      <DialogActions>
        <DialogClose onClick={onCancelClick}>Cancelar</DialogClose>
      </DialogActions>
    </>
  );
}

function Controlled({ onClose, ...props }: DialogProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Abrir</Button>
      <Button onClick={() => setOpen(false)}>Fechar por fora</Button>
      <Dialog
        {...props}
        open={open}
        onClose={(event) => {
          onClose?.(event);
          setOpen(false);
        }}
      >
        <Content />
      </Dialog>
    </>
  );
}

const click = (name: string) =>
  userEvent.setup().click(screen.getByRole('button', { name, hidden: true }));

describe('Dialog', () => {
  it('fica fora da árvore de acessibilidade enquanto fechado', () => {
    render(<Controlled />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('abre com nome e descrição vindos do título e da descrição', async () => {
    render(<Controlled />);
    await click('Abrir');
    const dialog = screen.getByRole('dialog', { name: 'Excluir projeto?' });
    expect(dialog).toHaveAccessibleDescription('Esta ação não pode ser desfeita.');
  });

  it('abre com showModal, e não com o atributo open', () => {
    const showModal = vi.spyOn(HTMLDialogElement.prototype, 'showModal');
    render(
      <Dialog open aria-label="Aviso">
        Texto
      </Dialog>,
    );
    expect(showModal).toHaveBeenCalledOnce();
    showModal.mockRestore();
  });

  it('DialogClose fecha, chama onClose uma vez e permite reabrir', async () => {
    const onClose = vi.fn();
    render(<Controlled onClose={onClose} />);
    await click('Abrir');
    await click('Cancelar');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onClose).toHaveBeenCalledOnce();
    await click('Abrir');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('não chama onClose quando quem fecha é a aplicação', async () => {
    const onClose = vi.fn();
    render(<Controlled onClose={onClose} />);
    await click('Abrir');
    await click('Fechar por fora');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('preventDefault no DialogClose impede o fechamento', async () => {
    render(
      <Dialog open>
        <Content onCancelClick={(event) => event.preventDefault()} />
      </Dialog>,
    );
    await click('Cancelar');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('não controlado: abre e fecha pela ref', async () => {
    const ref = createRef<HTMLDialogElement>();
    const onClose = vi.fn();
    render(
      <Dialog ref={ref} onClose={onClose}>
        <Content />
      </Dialog>,
    );
    act(() => ref.current?.showModal());
    expect(screen.getByRole('dialog')).toBe(ref.current);
    await click('Cancelar');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('não reage ao close de um diálogo aninhado', () => {
    const onOuterClose = vi.fn();
    render(
      <Dialog open aria-label="Externo" onClose={onOuterClose}>
        <Dialog open aria-label="Interno" />
      </Dialog>,
    );
    fireEvent(screen.getByRole('dialog', { name: 'Interno' }), new Event('close'));
    expect(onOuterClose).not.toHaveBeenCalled();
  });

  it('em StrictMode, montar já aberto não dispara onClose', async () => {
    const onClose = vi.fn();
    render(
      <StrictMode>
        <Dialog open onClose={onClose}>
          <Content />
        </Dialog>
      </StrictMode>,
    );
    await act(async () => {});
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('closedby="none" cancela o Esc onde o atributo não tem suporte', () => {
    render(
      <Dialog open closedby="none" aria-label="Aviso">
        Texto
      </Dialog>,
    );
    const cancel = new Event('cancel', { cancelable: true });
    fireEvent(screen.getByRole('dialog'), cancel);
    expect(cancel.defaultPrevented).toBe(true);
  });

  it('partes fora de um Dialog falham com mensagem clara', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<DialogTitle>Título</DialogTitle>)).toThrow(/dentro de um Dialog/);
    consoleError.mockRestore();
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = render(
      <Dialog open role="alertdialog">
        <Content />
      </Dialog>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
