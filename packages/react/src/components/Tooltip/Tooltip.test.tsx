import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Button } from '../Button/index.js';
import { Tooltip } from './Tooltip.js';

/** Abrir, fechar e posicionar são testados em `Tooltip.browser.test.tsx`. */
describe('Tooltip', () => {
  it('descreve o elemento, somando-se à descrição que ele já tem', async () => {
    const { container } = render(
      <>
        <p id="ajuda">Ajuda.</p>
        <Tooltip content="Todos verão.">
          <Button aria-describedby="ajuda">Compartilhar</Button>
        </Tooltip>
      </>,
    );
    const button = screen.getByRole('button', { name: 'Compartilhar' });
    expect(button).toHaveAccessibleDescription('Ajuda. Todos verão.');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('com type="label", dá nome a um botão só com ícone', async () => {
    const { container } = render(
      <Tooltip content="Fechar" type="label">
        <Button>
          <svg aria-hidden="true" />
        </Button>
      </Tooltip>,
    );
    const button = screen.getByRole('button', { name: 'Fechar' });
    expect(button).not.toHaveAttribute('aria-describedby');
    expect(await axeViolations(container)).toEqual([]);
  });
});
