import { act, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { installPopoverStub } from '../../../test/popover.js';
import { Tooltip } from './Tooltip.js';

/** As esperas do Tooltip, com `popover` simulado. O resto está em `Tooltip.browser.test.tsx`. */
const { isOpen } = installPopoverStub();
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

// Um relógio só: o Tooltip lembra quando o último fechou, e ele não pode voltar no tempo.
beforeAll(() => void vi.useFakeTimers());
afterAll(() => void vi.useRealTimers());
// Passa do tempo em que um tooltip abre sem espera por causa do anterior.
beforeEach(() => wait(1000));

const button = (name = 'Salvar') => screen.getByText(name);
const tip = (text = 'Dica') => screen.getByText(text);
const setup = (own: React.ComponentProps<'button'> = {}) =>
  render(
    <Tooltip content="Dica">
      <button {...own}>Salvar</button>
    </Tooltip>,
  );

describe('Tooltip, interação', () => {
  it('abre depois de 150 ms sob o ponteiro', () => {
    setup();
    fireEvent.pointerEnter(button());
    wait(149);
    expect(isOpen(tip())).toBe(false);
    wait(1);
    expect(isOpen(tip())).toBe(true);
  });

  it('não abre se o ponteiro só passar, nem no toque', () => {
    setup();
    fireEvent.pointerEnter(button());
    wait(100);
    fireEvent.pointerLeave(button());
    wait(1000);
    expect(isOpen(tip())).toBe(false);

    fireEvent.pointerEnter(button(), { pointerType: 'touch' });
    wait(1000);
    expect(isOpen(tip())).toBe(false);
  });

  it('fica aberto enquanto o ponteiro está nele e fecha quando sai', () => {
    setup();
    fireEvent.pointerEnter(button());
    wait(150);
    fireEvent.pointerLeave(button());
    wait(100);
    fireEvent.pointerEnter(tip());
    wait(1000);
    expect(isOpen(tip())).toBe(true);
    fireEvent.pointerLeave(tip());
    wait(150);
    expect(isOpen(tip())).toBe(false);
  });

  it('abre na hora com o foco e fecha ao perdê-lo', () => {
    setup();
    act(() => button().focus());
    expect(isOpen(tip())).toBe(true);
    act(() => button().blur());
    expect(isOpen(tip())).toBe(false);
  });

  it('Esc fecha e é consumido; as outras teclas passam', () => {
    setup();
    act(() => button().focus());
    expect(fireEvent.keyDown(button(), { key: 'a' })).toBe(true);
    expect(isOpen(tip())).toBe(true);
    expect(fireEvent.keyDown(button(), { key: 'Escape' })).toBe(false);
    expect(isOpen(tip())).toBe(false);
    expect(fireEvent.keyDown(button(), { key: 'Escape' })).toBe(true);
  });

  it('logo depois de um, o vizinho abre sem espera, e só um fica aberto', () => {
    render(
      <>
        <Tooltip content="Dica A">
          <button>A</button>
        </Tooltip>
        <Tooltip content="Dica B">
          <button>B</button>
        </Tooltip>
      </>,
    );
    fireEvent.pointerEnter(button('A'));
    wait(150);
    fireEvent.pointerEnter(button('B'));
    expect(isOpen(tip('Dica A'))).toBe(false);
    expect(isOpen(tip('Dica B'))).toBe(true);
  });

  it('mantém os eventos que o elemento já tinha, e o clique fecha', () => {
    const own = {
      onPointerEnter: vi.fn(),
      onPointerLeave: vi.fn(),
      onPointerDown: vi.fn(),
      onClick: vi.fn(),
      onFocus: vi.fn(),
      onBlur: vi.fn(),
    };
    setup(own);
    act(() => button().focus());
    fireEvent.pointerEnter(button());
    fireEvent.pointerDown(button());
    expect(isOpen(tip())).toBe(false);
    fireEvent.click(button());
    fireEvent.pointerLeave(button());
    act(() => button().blur());
    for (const handler of Object.values(own)) expect(handler).toHaveBeenCalledOnce();
  });

  it('desmontado durante a espera, não tenta abrir', () => {
    const { unmount } = setup();
    fireEvent.pointerEnter(button());
    const element = tip();
    unmount();
    wait(1000);
    expect(isOpen(element)).toBe(false);
  });

  it('repassa ref, className e eventos do próprio tooltip', () => {
    const ref = createRef<HTMLSpanElement>();
    const onPointerEnter = vi.fn();
    const onPointerLeave = vi.fn();
    render(
      <Tooltip
        ref={ref}
        content="Dica"
        side="end"
        className="meu"
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
      >
        <button>Salvar</button>
      </Tooltip>,
    );
    fireEvent.pointerEnter(tip());
    fireEvent.pointerLeave(tip());
    expect(ref.current).toBe(tip());
    expect(tip()).toHaveClass('azio-tooltip', 'meu');
    expect(tip()).toHaveAttribute('data-side', 'end');
    expect(onPointerEnter).toHaveBeenCalledOnce();
    expect(onPointerLeave).toHaveBeenCalledOnce();
  });
});
