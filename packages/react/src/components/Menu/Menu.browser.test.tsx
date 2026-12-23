import { render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { pressTab } from '../../../test/keyboard.js';
import { transitionsSettled } from '../../../test/motion.js';
import { Dialog, DialogClose } from '../Dialog/index.js';
import { Tooltip } from '../Tooltip/index.js';
import { Menu, MenuItem, MenuList, MenuSeparator, MenuTrigger } from './Menu.js';
import type { MenuListProps } from './Menu.js';

function Example({
  onAction,
  ...props
}: MenuListProps & { onAction?: (event: React.MouseEvent) => void }) {
  return (
    <Menu>
      <MenuTrigger>Ações</MenuTrigger>
      <MenuList {...props}>
        <MenuItem onClick={onAction}>Renomear</MenuItem>
        <MenuItem onClick={onAction}>Duplicar</MenuItem>
        <MenuItem disabled onClick={onAction}>
          Mover
        </MenuItem>
        <MenuSeparator />
        <MenuItem onClick={onAction}>Remover</MenuItem>
        <MenuItem onClick={onAction}>Índice</MenuItem>
      </MenuList>
    </Menu>
  );
}

const trigger = () => screen.getByRole('button', { name: 'Ações' });
const list = () => screen.getByRole('menu', { hidden: true });
const item = (name: string) => screen.getByRole('menuitem', { name });
const isOpen = () => list().matches(':popover-open');
const opened = () => waitFor(() => expect(trigger()).toHaveAttribute('aria-expanded', 'true'));
const closed = () => waitFor(() => expect(trigger()).toHaveAttribute('aria-expanded', 'false'));

async function openWith(key: string) {
  trigger().focus();
  await userEvent.keyboard(`{${key}}`);
  await opened();
}

afterEach(() => vi.restoreAllMocks());

describe('Menu no navegador', () => {
  it.each([
    ['Enter', 'Renomear'],
    ['ArrowDown', 'Renomear'],
    ['ArrowUp', 'Índice'],
  ])('%s abre com o foco em %s', async (key, name) => {
    render(<Example />);
    await openWith(key);
    expect(item(name)).toHaveFocus();
  });

  it('setas dão a volta e passam por itens desabilitados; Home e End vão às pontas', async () => {
    render(<Example />);
    await openWith('Enter');
    await userEvent.keyboard('{ArrowUp}');
    expect(item('Índice')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(item('Renomear')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(item('Mover')).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(item('Índice')).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(item('Renomear')).toHaveFocus();
  });

  it('digitar vai ao item: palavra, letra repetida e sem acento', async () => {
    render(<Example />);
    await openWith('Enter');
    await userEvent.keyboard('rem');
    expect(item('Remover')).toHaveFocus();
    await new Promise((resolve) => setTimeout(resolve, 550));
    await userEvent.keyboard('i');
    expect(item('Índice')).toHaveFocus();
    await new Promise((resolve) => setTimeout(resolve, 550));
    await userEvent.keyboard('rr');
    expect(item('Remover')).toHaveFocus();
  });

  it('Esc fecha, devolve o foco e permite reabrir', async () => {
    render(<Example />);
    await openWith('Enter');
    await userEvent.keyboard('{Escape}');
    await closed();
    expect(trigger()).toHaveFocus();
    await openWith('Enter');
    expect(isOpen()).toBe(true);
  });

  it('Tab fecha e segue para o próximo elemento', async () => {
    render(
      <>
        <Example />
        <input aria-label="Depois" />
      </>,
    );
    await openWith('Enter');
    await userEvent.keyboard('{Tab}');
    await closed();
    expect(screen.getByLabelText('Depois')).toHaveFocus();
  });

  it.each(['Enter', ' '])('a tecla "%s" escolhe o item, fecha e devolve o foco', async (key) => {
    const onAction = vi.fn();
    render(<Example onAction={onAction} />);
    await openWith('Enter');
    await userEvent.keyboard(key === 'Enter' ? '{Enter}' : ' ');
    await closed();
    expect(onAction).toHaveBeenCalledOnce();
    expect(trigger()).toHaveFocus();
  });

  it('item desabilitado não age nem fecha', async () => {
    const onAction = vi.fn();
    render(<Example onAction={onAction} />);
    await openWith('Enter');
    await userEvent.keyboard('m{Enter}');
    expect(item('Mover')).toHaveFocus();
    expect(onAction).not.toHaveBeenCalled();
    expect(isOpen()).toBe(true);
  });

  it('preventDefault no onClick mantém o menu aberto', async () => {
    render(<Example onAction={(event) => event.preventDefault()} />);
    await openWith('Enter');
    await userEvent.keyboard('{Enter}');
    expect(isOpen()).toBe(true);
  });

  it('pelo ponteiro: abre sem destaque, o item sob ele ganha foco e o clique no botão fecha', async () => {
    render(<Example />);
    await userEvent.click(trigger());
    await opened();
    expect(list()).toHaveFocus();
    await userEvent.hover(item('Duplicar'));
    expect(item('Duplicar')).toHaveFocus();
    await userEvent.click(trigger());
    await closed();
    expect(isOpen()).toBe(false);
  });

  it('clicar fora fecha', async () => {
    render(<Example />);
    await userEvent.click(trigger());
    await opened();
    await userEvent.click(page.elementLocator(document.documentElement), {
      position: { x: 700, y: 450 },
    });
    await closed();
  });

  it('dentro de um diálogo, Esc fecha só o menu', async () => {
    render(
      <Dialog open aria-label="Projeto">
        <Example />
      </Dialog>,
    );
    await openWith('Enter');
    await userEvent.keyboard('{Escape}');
    await closed();
    expect(document.querySelector('dialog')).toHaveAttribute('open');
  });

  it('um item pode abrir um diálogo, que ao fechar devolve o foco ao botão', async () => {
    function Page() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Example onAction={() => setOpen(true)} />
          <Dialog open={open} onClose={() => setOpen(false)} aria-label="Confirmação">
            <DialogClose>Cancelar</DialogClose>
          </Dialog>
        </>
      );
    }
    render(<Page />);
    await openWith('Enter');
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(trigger()).toHaveFocus());
  });

  it('com Tooltip no mesmo botão, abrir o menu fecha o tooltip', async () => {
    render(
      <div style={{ paddingTop: 80 }}>
        <Menu>
          <Tooltip content="Ações" type="label">
            <MenuTrigger>…</MenuTrigger>
          </Tooltip>
          <MenuList aria-label="Ações">
            <MenuItem>Copiar</MenuItem>
          </MenuList>
        </Menu>
      </div>,
    );
    const tooltip = screen.getByText('Ações');
    await pressTab();
    expect(tooltip.matches(':popover-open')).toBe(true);
    await userEvent.keyboard('{Enter}');
    await opened();
    expect(tooltip.matches(':popover-open')).toBe(false);
    expect(item('Copiar')).toHaveFocus();
    expect(list().getBoundingClientRect().top).toBeCloseTo(
      trigger().getBoundingClientRect().bottom + 4,
      0,
    );
  });

  describe.each([
    ['CSS', true],
    ['JavaScript', false],
  ])('posição por %s', (_, native) => {
    async function boxes(style: React.CSSProperties, props: MenuListProps = {}, dir = 'ltr') {
      if (!native) vi.spyOn(CSS, 'supports').mockReturnValue(false);
      render(
        <div dir={dir} style={{ position: 'absolute', ...style }}>
          <Example {...props} />
        </div>,
      );
      await openWith('Enter');
      await transitionsSettled();
      return { anchor: trigger().getBoundingClientRect(), box: list().getBoundingClientRect() };
    }

    it.each([
      ['start', 'ltr', 'left'],
      ['end', 'ltr', 'right'],
      ['start', 'rtl', 'right'],
      ['end', 'rtl', 'left'],
    ] as const)('align="%s" em %s alinha pela borda %s', async (align, dir, edge) => {
      const { anchor, box } = await boxes({ left: 350, top: 100 }, { align }, dir);
      expect(box.top).toBeCloseTo(anchor.bottom + 4, 0);
      expect(box[edge]).toBeCloseTo(anchor[edge], 0);
    });

    it('sem espaço abaixo, abre acima', async () => {
      const { anchor, box } = await boxes({ left: 300, top: 440 });
      expect(box.bottom).toBeCloseTo(anchor.top - 4, 0);
    });

    it('acompanha o botão na rolagem', async () => {
      await boxes({ left: 300, top: 100, height: 2000 });
      window.scrollTo(0, 60);
      await waitFor(() =>
        expect(list().getBoundingClientRect().top).toBeCloseTo(
          trigger().getBoundingClientRect().bottom + 4,
          0,
        ),
      );
      expect(window.scrollY).toBe(60);
      window.scrollTo(0, 0);
    });
  });
});
