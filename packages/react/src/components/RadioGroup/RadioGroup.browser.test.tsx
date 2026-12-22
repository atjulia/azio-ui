import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { server, userEvent } from 'vitest/browser';
import { Button } from '../Button/index.js';
import { Legend } from '../Fieldset/index.js';
import { Input } from '../Input/index.js';
import { Radio, RadioGroup } from './RadioGroup.js';

// No macOS, o Tab do Safari só para em campos de texto; Option+Tab para em todos os controles.
const TAB = server.browser === 'webkit' ? '{Alt>}{Tab}{/Alt}' : '{Tab}';

describe('RadioGroup no navegador', () => {
  it('Tab entra na opção marcada, as setas mudam a seleção e o Tab sai do grupo', async () => {
    render(
      <>
        <Input aria-label="Antes" />
        <RadioGroup defaultValue="b">
          <Legend>Opções</Legend>
          <Radio value="a" aria-label="A" />
          <Radio value="b" aria-label="B" />
          <Radio value="c" aria-label="C" />
        </RadioGroup>
        <Input aria-label="Depois" />
      </>,
    );
    const radio = (name: string) => screen.getByRole('radio', { name });

    screen.getByRole('textbox', { name: 'Antes' }).focus();
    await userEvent.keyboard(TAB);
    expect(radio('B')).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    expect(radio('C')).toHaveFocus();
    expect(radio('C')).toBeChecked();

    await userEvent.keyboard(TAB);
    expect(screen.getByRole('textbox', { name: 'Depois' })).toHaveFocus();
  });

  it('obrigatório sem escolha impede o envio do formulário', async () => {
    let submitted = false;
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submitted = true;
        }}
      >
        <RadioGroup required>
          <Legend>Opções</Legend>
          <Radio value="a" aria-label="A" />
        </RadioGroup>
        <Button type="submit">Enviar</Button>
      </form>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(submitted).toBe(false);
    await userEvent.click(screen.getByRole('radio'));
    await userEvent.click(screen.getByRole('button'));
    expect(submitted).toBe(true);
  });
});
