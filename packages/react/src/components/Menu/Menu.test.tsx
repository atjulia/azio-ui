import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Menu, MenuItem, MenuList, MenuSeparator, MenuTrigger } from './Menu.js';

/** Abrir, fechar, foco e teclado são testados em `Menu.browser.test.tsx`. */
describe('Menu', () => {
  it('liga o botão à lista e nomeia a lista pelo botão', async () => {
    const { container } = render(
      <Menu>
        <MenuTrigger>Ações</MenuTrigger>
        <MenuList>
          <MenuItem>Renomear</MenuItem>
          <MenuSeparator />
          <MenuItem disabled>Mover</MenuItem>
        </MenuList>
      </Menu>,
    );
    const trigger = screen.getByRole('button', { name: 'Ações' });
    const list = screen.getByRole('menu', { hidden: true });
    expect(list).toHaveAttribute('aria-labelledby', trigger.id);
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveAttribute('popovertarget', list.id);
    expect(screen.getByRole('menuitem', { name: 'Mover', hidden: true })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it('aria-label da lista substitui o nome do botão', () => {
    render(
      <Menu>
        <MenuTrigger>⋯</MenuTrigger>
        <MenuList aria-label="Mais ações">
          <MenuItem>Copiar</MenuItem>
        </MenuList>
      </Menu>,
    );
    // Fechada, a lista não tem nome calculável: basta não competir com o `aria-label`.
    expect(screen.getByRole('menu', { hidden: true })).not.toHaveAttribute('aria-labelledby');
  });

  it('fora de um Menu, falha com mensagem clara', () => {
    expect(() => render(<MenuItem>Solto</MenuItem>)).toThrow(/dentro de um Menu/);
  });
});
