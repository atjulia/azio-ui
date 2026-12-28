import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Menu, MenuItem, MenuList, MenuSeparator, MenuTrigger } from './Menu.js';

/** Opening, closing, focus and keyboard are tested in `Menu.browser.test.tsx`. */
describe('Menu', () => {
  it('links the button to the list and names the list after the button', async () => {
    const { container } = render(
      <Menu>
        <MenuTrigger>Actions</MenuTrigger>
        <MenuList>
          <MenuItem>Rename</MenuItem>
          <MenuSeparator />
          <MenuItem disabled>Move</MenuItem>
        </MenuList>
      </Menu>,
    );
    const trigger = screen.getByRole('button', { name: 'Actions' });
    const list = screen.getByRole('menu', { hidden: true });
    expect(list).toHaveAttribute('aria-labelledby', trigger.id);
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveAttribute('popovertarget', list.id);
    expect(screen.getByRole('menuitem', { name: 'Move', hidden: true })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it('aria-label on the list replaces the name of the button', () => {
    render(
      <Menu>
        <MenuTrigger>⋯</MenuTrigger>
        <MenuList aria-label="More actions">
          <MenuItem>Copy</MenuItem>
        </MenuList>
      </Menu>,
    );
    // While closed, the list has no computable name: it is enough not to compete with `aria-label`.
    expect(screen.getByRole('menu', { hidden: true })).not.toHaveAttribute('aria-labelledby');
  });

  it('outside a Menu, fails with a clear message', () => {
    expect(() => render(<MenuItem>Loose</MenuItem>)).toThrow(/inside a Menu/);
  });
});
