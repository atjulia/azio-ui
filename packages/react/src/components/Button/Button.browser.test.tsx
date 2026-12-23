import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Button } from './Button.js';

describe('Button carregando, no navegador', () => {
  it('mantém o tamanho', () => {
    const { rerender } = render(<Button>Salvar alterações</Button>);
    const button = screen.getByRole('button');
    const before = button.getBoundingClientRect();

    rerender(<Button loading>Salvar alterações</Button>);
    const after = button.getBoundingClientRect();
    expect([after.width, after.height]).toEqual([before.width, before.height]);
  });

  it('impede o reenvio, inclusive por Enter em um campo', async () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    const form = (loading: boolean) => (
      <form onSubmit={onSubmit}>
        <input aria-label="Nome" />
        <Button type="submit" loading={loading}>
          Enviar
        </Button>
      </form>
    );
    const { rerender } = render(form(false));
    screen.getByLabelText('Nome').focus();
    await userEvent.keyboard('{Enter}');
    expect(onSubmit).toHaveBeenCalledTimes(1);

    rerender(form(true));
    await userEvent.keyboard('{Enter}');
    screen.getByRole('button').click();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
