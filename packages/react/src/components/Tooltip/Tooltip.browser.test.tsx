import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { pressTab } from '../../../test/keyboard.js';
import { Button } from '../Button/index.js';
import { Dialog } from '../Dialog/index.js';
import { Menu, MenuItem, MenuList, MenuTrigger } from '../Menu/index.js';
import { animationsSettled } from '../../../test/motion.js';
import { Tooltip } from './Tooltip.js';
import type { TooltipProps } from './Tooltip.js';

function Example({ name = 'Botão', ...props }: Partial<TooltipProps> & { name?: string }) {
  return (
    <Tooltip content={`Dica de ${name}`} {...props}>
      <Button>{name}</Button>
    </Tooltip>
  );
}

const button = (name = 'Botão') => screen.getByRole('button', { name });
const tip = (name = 'Botão') => screen.getByText(`Dica de ${name}`);
const isOpen = (name?: string) => tip(name).matches(':popover-open');
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const outside = () => page.elementLocator(document.documentElement);
const hoverOut = () => userEvent.hover(outside(), { position: { x: 790, y: 490 } });

async function focusByKeyboard() {
  await pressTab();
  expect(button()).toHaveFocus();
}

beforeEach(async () => {
  await hoverOut();
  // Passa do tempo em que o próximo tooltip abriria sem espera.
  await wait(350);
});
afterEach(() => vi.restoreAllMocks());

describe('Tooltip no navegador', () => {
  it('no hover, espera antes de abrir e fecha ao sair', async () => {
    render(<Example />);
    await userEvent.hover(button());
    expect(isOpen()).toBe(false);
    await waitFor(() => expect(isOpen()).toBe(true));
    await hoverOut();
    await waitFor(() => expect(isOpen()).toBe(false));
  });

  it('continua aberto com o ponteiro sobre ele', async () => {
    render(<Example />);
    await userEvent.hover(button());
    await waitFor(() => expect(isOpen()).toBe(true));
    await userEvent.hover(tip());
    await wait(300);
    expect(isOpen()).toBe(true);
  });

  it('abre no foco do teclado; Esc fecha sem tirar o foco', async () => {
    render(<Example />);
    await focusByKeyboard();
    expect(isOpen()).toBe(true);
    await userEvent.keyboard('{Escape}');
    expect(isOpen()).toBe(false);
    expect(button()).toHaveFocus();
  });

  it('num diálogo, o primeiro Esc fecha só o tooltip', async () => {
    render(
      <Dialog open aria-label="Aviso">
        <Button>Primeiro</Button>
        <Example />
      </Dialog>,
    );
    await focusByKeyboard();
    await waitFor(() => expect(isOpen()).toBe(true));
    await userEvent.keyboard('{Escape}');
    await wait(50);
    expect(isOpen()).toBe(false);
    expect(document.querySelector('dialog')).toHaveAttribute('open');
  });

  it('clicar fecha e não reabre', async () => {
    render(<Example />);
    await userEvent.hover(button());
    await waitFor(() => expect(isOpen()).toBe(true));
    await userEvent.click(button());
    await wait(100);
    expect(isOpen()).toBe(false);
  });

  it('o vizinho abre sem espera, e só um fica aberto', async () => {
    render(
      <div style={{ paddingTop: 80 }}>
        <Example name="A" />
        <Example name="B" />
      </div>,
    );
    await userEvent.hover(button('A'));
    await waitFor(() => expect(isOpen('A')).toBe(true));
    await userEvent.hover(button('B'));
    await wait(50);
    expect([isOpen('A'), isOpen('B')]).toEqual([false, true]);
  });

  it('desmontar aberto não deixa o Esc preso', async () => {
    const { unmount } = render(<Example />);
    await focusByKeyboard();
    unmount();
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    document.body.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  /** Os mesmos casos com o CSS e com a alternativa em JavaScript. */
  describe.each([
    ['CSS', true],
    ['JavaScript', false],
  ])('posição por %s', (_, native) => {
    beforeEach(() => {
      if (!native) vi.spyOn(CSS, 'supports').mockReturnValue(false);
    });

    async function boxes(props: Partial<TooltipProps>, style: React.CSSProperties, dir = 'ltr') {
      render(
        <div dir={dir} style={{ position: 'absolute', ...style }}>
          <Example {...props} />
        </div>,
      );
      await focusByKeyboard();
      await waitFor(() => expect(isOpen()).toBe(true));
      await animationsSettled();
      return {
        anchor: button().getBoundingClientRect(),
        box: tip().getBoundingClientRect(),
      };
    }
    const center = (rect: DOMRect) => rect.left + rect.width / 2;

    it('acima, centralizado', async () => {
      const { anchor, box } = await boxes({}, { left: 300, top: 200 });
      expect(box.bottom).toBeCloseTo(anchor.top - 8, 0);
      expect(center(box)).toBeCloseTo(center(anchor), 0);
    });

    it('sem espaço acima, vai para baixo', async () => {
      const { anchor, box } = await boxes({}, { left: 300, top: 0 });
      expect(box.top).toBeCloseTo(anchor.bottom + 8, 0);
    });

    it('perto da borda, não sai da tela', async () => {
      const { box } = await boxes({ content: 'Dica de Botão' }, { left: 0, top: 200 });
      expect(box.left).toBeGreaterThanOrEqual(0);
    });

    it.each(['ltr', 'rtl'])('side="end" segue a direção do texto em %s', async (dir) => {
      const { anchor, box } = await boxes({ side: 'end' }, { left: 300, top: 200 }, dir);
      if (dir === 'ltr') expect(box.left).toBeCloseTo(anchor.right + 8, 0);
      else expect(box.right).toBeCloseTo(anchor.left - 8, 0);
    });
  });

  describe('no botão de um menu', () => {
    const setup = () => {
      render(
        <div style={{ padding: 80 }}>
          <Menu>
            <Tooltip content="Mais ações" type="label">
              <MenuTrigger>…</MenuTrigger>
            </Tooltip>
            <MenuList aria-label="Mais ações">
              <MenuItem>Copiar</MenuItem>
            </MenuList>
          </Menu>
        </div>,
      );
      return {
        trigger: screen.getByRole('button'),
        tip: screen.getByText('Mais ações'),
        item: screen.getByText('Copiar'),
      };
    };

    // Ao fechar, o navegador devolve o foco ao botão antes de terminar, e recusa abrir outro popover.
    it.each(['{Enter}', '{Escape}'])(
      '%s fecha o menu sem erro e sem abrir o tooltip',
      async (key) => {
        const errors = vi.fn((event: ErrorEvent) => event.preventDefault());
        window.addEventListener('error', errors);
        const { trigger, tip, item } = setup();
        await pressTab();
        await userEvent.keyboard('{Enter}');
        await waitFor(() => expect(item).toHaveFocus());

        await userEvent.keyboard(key);
        await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
        window.removeEventListener('error', errors);
        expect(errors).not.toHaveBeenCalled();
        expect(trigger).toHaveFocus();
        expect(tip.matches(':popover-open')).toBe(false);
      },
    );

    it('com o menu aberto, o ponteiro no botão não abre o tooltip por cima', async () => {
      const { trigger, tip } = setup();
      await userEvent.click(trigger);
      await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'true'));
      fireEvent.pointerEnter(trigger, { pointerType: 'mouse' });
      await wait(250);
      expect(tip.matches(':popover-open')).toBe(false);
    });
  });
});
