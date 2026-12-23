import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Button } from './Button.js';
import type { ButtonVariant } from './Button.js';

describe('Button', () => {
  it('renderiza um botão com nome acessível vindo do conteúdo', () => {
    render(<Button>Salvar</Button>);
    expect(screen.getByRole('button', { name: 'Salvar' })).toBeInTheDocument();
  });

  it('usa type="button" por padrão, evitando envio acidental de formulário', () => {
    const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
    render(
      <form onSubmit={(event) => onSubmit(event.nativeEvent as SubmitEvent)}>
        <Button>Ação</Button>
      </form>,
    );

    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('type', 'button');
    button.click();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('aceita type="submit" explícito', () => {
    render(<Button type="submit">Enviar</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });

  it('expõe variante e tamanho como data-attributes, com padrões primary/md', () => {
    const { rerender } = render(<Button>Padrão</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('data-variant', 'primary');
    expect(button).toHaveAttribute('data-size', 'md');

    rerender(
      <Button variant="ghost" size="sm">
        Ghost
      </Button>,
    );
    expect(button).toHaveAttribute('data-variant', 'ghost');
    expect(button).toHaveAttribute('data-size', 'sm');
  });

  it('não deixa props arbitrárias sobrescreverem a variante', () => {
    render(<Button {...{ 'data-variant': 'hack' }}>Botão</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-variant', 'primary');
  });

  it('combina className do consumidor com a classe base', () => {
    render(<Button className="custom">Botão</Button>);
    expect(screen.getByRole('button')).toHaveClass('azio-button', 'custom');
  });

  it('repassa a ref para o elemento <button> (ref como prop, React 19)', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Botão</Button>);
    expect(ref.current).toBe(screen.getByRole('button'));
  });

  it('dispara onClick por clique, Enter e Espaço', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Botão</Button>);

    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');

    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('quando desabilitado, não dispara onClick e sai da ordem de tabulação', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Botão
      </Button>,
    );

    const button = screen.getByRole('button');
    await user.click(button);
    await user.tab();

    expect(onClick).not.toHaveBeenCalled();
    expect(button).toBeDisabled();
    expect(button).not.toHaveFocus();
  });

  it('carregando, ignora cliques sem perder o foco nem o nome', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onParentClick = vi.fn();
    const example = (loading: boolean) => (
      // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
      <div onClick={onParentClick}>
        <Button loading={loading} onClick={onClick}>
          Salvar
        </Button>
      </div>
    );
    const { rerender } = render(example(false));
    const button = screen.getByRole('button', { name: 'Salvar' });
    button.focus();

    rerender(example(true));
    await user.click(button);
    await user.keyboard('{Enter}');
    expect(onClick).not.toHaveBeenCalled();
    expect(onParentClick).not.toHaveBeenCalled();
    expect(button).toHaveFocus();
    expect(button).toHaveAccessibleName('Salvar');
    expect(button).toHaveAttribute('aria-disabled', 'true');

    rerender(example(false));
    await user.click(button);
    expect(onClick).toHaveBeenCalledOnce();
    expect(button).not.toHaveAttribute('aria-disabled');
  });

  it('carregando, não tem violações de acessibilidade', async () => {
    const { container } = render(<Button loading>Salvar</Button>);
    expect(await axeViolations(container)).toEqual([]);
  });

  it.each<ButtonVariant>(['primary', 'secondary', 'ghost', 'danger'])(
    'variante %s não tem violações de acessibilidade',
    async (variant) => {
      const { container } = render(<Button variant={variant}>Botão</Button>);
      expect(await axeViolations(container)).toEqual([]);
    },
  );

  it('botão só com ícone precisa de aria-label para ter nome acessível', async () => {
    const { container } = render(
      <Button aria-label="Fechar">
        <svg aria-hidden="true" viewBox="0 0 16 16" />
      </Button>,
    );
    expect(screen.getByRole('button', { name: 'Fechar' })).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
});
