import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Toaster } from './Toaster.js';
import type { ToasterProps } from './Toaster.js';
import { clearToasts, toast } from './toastStore.js';

const setup = (props: Partial<ToasterProps> = {}) =>
  render(<Toaster label="Notificações" closeLabel="Fechar" {...props} />);

const show = (...args: Parameters<typeof toast>) => {
  let dismiss = () => {};
  act(() => {
    dismiss = toast(...args);
  });
  return dismiss;
};
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
// O jsdom não implementa popover: para ele, a região está sempre oculta e sem nome acessível.
const region = () => screen.getByLabelText('Notificações');
/** O que está oculto não recebe foco, nem no jsdom. */
const reveal = () => void (region().style.display = 'block');
const messages = () =>
  Array.from(region().querySelectorAll('.azio-toast__message'), (node) => node.textContent);

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  act(clearToasts);
  vi.useRealTimers();
});

describe('Toast', () => {
  it('aparece embaixo, no fim, por padrão', () => {
    setup();
    expect(region()).toHaveAttribute('data-position', 'bottom-end');
  });

  it('some em 6 segundos', () => {
    setup();
    show('Salvo.');
    wait(5999);
    expect(messages()).toEqual(['Salvo.']);
    wait(1);
    expect(messages()).toEqual([]);
  });

  it('com ação, fica até ser fechado', () => {
    setup();
    const onClick = vi.fn();
    show('Arquivado.', { action: { label: 'Desfazer', onClick } });
    wait(60_000);
    expect(messages()).toEqual(['Arquivado.']);

    fireEvent.click(screen.getByText('Desfazer'));
    expect(onClick).toHaveBeenCalledOnce();
    expect(messages()).toEqual([]);
  });

  it('com o ponteiro em cima ou a aba oculta, a contagem para e depois recomeça', () => {
    setup();
    show('Salvo.');
    wait(5000);
    fireEvent.pointerMove(region());
    wait(60_000);
    expect(messages()).toEqual(['Salvo.']);
    fireEvent.pointerLeave(region());

    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    fireEvent(document, new Event('visibilitychange'));
    wait(60_000);
    expect(messages()).toEqual(['Salvo.']);
    hidden.mockRestore();
    fireEvent(document, new Event('visibilitychange'));

    wait(5999);
    expect(messages()).toEqual(['Salvo.']);
    wait(1);
    expect(messages()).toEqual([]);
  });

  it('empilha todos, com o mais novo na frente, e nenhum espera a vez', () => {
    setup();
    for (const message of ['1', '2', '3', '4', '5']) show(message);
    expect(messages()).toEqual(['5', '4', '3', '2', '1']);
    const front = region().querySelectorAll('[data-front]');
    expect(front).toHaveLength(1);
    expect(front[0]).toHaveTextContent('5');
    expect(region().querySelectorAll('[data-buried]')).toHaveLength(2);

    wait(6000);
    expect(messages()).toEqual([]);
  });

  it('o ponteiro abre a pilha; no toque, ela só fecha com um toque fora', () => {
    setup();
    show('1');
    show('2');
    expect(region()).not.toHaveAttribute('data-expanded');
    fireEvent.pointerMove(region());
    expect(region()).toHaveAttribute('data-expanded');
    fireEvent.pointerLeave(region());
    expect(region()).not.toHaveAttribute('data-expanded');

    fireEvent.pointerDown(region());
    expect(region()).toHaveAttribute('data-expanded');
    fireEvent.pointerDown(document.body);
    expect(region()).not.toHaveAttribute('data-expanded');
  });

  it('a função devolvida fecha o Toast', () => {
    setup();
    const dismiss = show('Enviando…');
    act(dismiss);
    expect(messages()).toEqual([]);
  });

  it('anuncia o texto em uma região que já existia, e só uma vez', () => {
    setup();
    const status = screen.getByRole('status');
    expect(status).toBeEmptyDOMElement();
    show('Arquivado.', { action: { label: 'Desfazer', onClick: () => {} } });
    expect(screen.getByRole('status')).toBe(status);
    expect(status).toHaveTextContent('Arquivado. Desfazer');
    wait(1000);
    expect(status).toBeEmptyDOMElement();
    expect(messages()).toEqual(['Arquivado.']);
  });

  it('não tem violações de acessibilidade', async () => {
    vi.useRealTimers();
    const { container } = setup();
    show('Salvo.', { variant: 'success' });
    expect(await axeViolations(container)).toEqual([]);
  });

  it('Esc fecha o que tem o foco; o foco vai para outro e depois volta', () => {
    render(<button>Página</button>);
    setup();
    reveal();
    const page = screen.getByText('Página');
    const action = { label: 'Agir', onClick: () => {} };
    show('Um', { action });
    show('Dois', { action });
    const item = (message: string) => screen.getByText(message, { selector: 'p' }).closest('li')!;

    act(() => page.focus());
    act(() => item('Dois').querySelector('button')!.focus());
    expect(region()).toHaveAttribute('data-expanded');
    fireEvent.keyDown(document.activeElement!, { key: 'a' });
    expect(messages()).toEqual(['Dois', 'Um']);

    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(messages()).toEqual(['Um']);
    expect(item('Um')).toContainElement(document.activeElement as HTMLElement);
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(page).toHaveFocus();
    expect(region()).not.toHaveAttribute('data-expanded');
  });

  it('o foco nele para a contagem, que volta quando o foco sai', () => {
    setup();
    reveal();
    show('Salvo.');
    const close = screen.getByLabelText('Fechar');
    act(() => close.focus());
    wait(60_000);
    expect(messages()).toEqual(['Salvo.']);
    act(() => close.blur());
    wait(6000);
    expect(messages()).toEqual([]);
  });

  it('o botão de fechar fecha só o seu', () => {
    setup();
    show('Um');
    show('Dois');
    fireEvent.click(screen.getAllByLabelText('Fechar')[1]!);
    expect(messages()).toEqual(['Dois']);
  });

  it('mostra o que foi pedido antes de o Toaster entrar na página', () => {
    show('Cedo.');
    setup();
    expect(messages()).toEqual(['Cedo.']);
  });
});
