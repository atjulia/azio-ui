import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Alert, AlertTitle } from './Alert.js';

describe('Alert', () => {
  it('não é anunciado por padrão', () => {
    render(<Alert>Atualizado toda noite.</Alert>);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('aceita role="alert" para problemas urgentes', () => {
    render(
      <Alert role="alert" variant="danger">
        Sem conexão.
      </Alert>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Sem conexão.');
  });

  it.each(['neutral', 'success', 'warning', 'danger'] as const)(
    'a variante %s tem ícone decorativo',
    (variant) => {
      const { container } = render(<Alert variant={variant}>Mensagem</Alert>);
      expect(container.firstElementChild).toHaveAttribute('data-variant', variant);
      expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    },
  );

  it('repassa ref, className e atributos', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Alert ref={ref} className="meu" id="aviso">
        <AlertTitle className="titulo">Título</AlertTitle>
      </Alert>,
    );
    expect(ref.current).toHaveClass('azio-alert', 'meu');
    expect(ref.current).toHaveAttribute('id', 'aviso');
    expect(screen.getByText('Título')).toHaveClass('azio-alert-title', 'titulo');
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = render(
      <Alert variant="warning">
        <AlertTitle>Seu plano vence amanhã</AlertTitle>
        Renove para continuar.
      </Alert>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
