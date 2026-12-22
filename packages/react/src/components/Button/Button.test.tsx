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
