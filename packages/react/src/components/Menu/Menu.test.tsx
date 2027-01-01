import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import {
  Menu,
  MenuItem,
  MenuList,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from './Menu.js';

afterEach(() => vi.restoreAllMocks());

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

  it('options say which one is the current, and the label names their group', async () => {
    const { container } = render(
      <Menu>
        <MenuTrigger>Account</MenuTrigger>
        <MenuList>
          <MenuItem>Profile</MenuItem>
          <MenuRadioGroup label="Theme" value="dark" onValueChange={() => {}}>
            <MenuRadioItem value="light">Light</MenuRadioItem>
            <MenuRadioItem value="dark">Dark</MenuRadioItem>
          </MenuRadioGroup>
        </MenuList>
      </Menu>,
    );
    const group = screen.getByRole('group', { hidden: true });
    expect(document.getElementById(group.getAttribute('aria-labelledby')!)).toHaveTextContent(
      'Theme',
    );
    const option = (name: string) => screen.getByText(name, { selector: 'button' });
    expect(option('Light')).toHaveAttribute('role', 'menuitemradio');
    expect(option('Light')).toHaveAttribute('aria-checked', 'false');
    expect(option('Dark')).toHaveAttribute('aria-checked', 'true');
    expect(option('Dark')).toHaveAttribute('type', 'button');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('with `null`, no option is the current; without a label, `aria-label` names the group', () => {
    render(
      <Menu>
        <MenuTrigger>Status</MenuTrigger>
        <MenuList>
          <MenuRadioGroup aria-label="Status" value={null} onValueChange={() => {}}>
            <MenuRadioItem value="open">Open</MenuRadioItem>
          </MenuRadioGroup>
        </MenuList>
      </Menu>,
    );
    const group = screen.getByRole('group', { hidden: true });
    expect(group).toHaveAttribute('aria-label', 'Status');
    expect(group).not.toHaveAttribute('aria-labelledby');
    expect(document.querySelector('[aria-checked="true"]')).toBeNull();
  });

  it('an option outside a group fails with a clear message', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() =>
      render(
        <Menu>
          <MenuRadioItem value="a">Loose</MenuRadioItem>
        </Menu>,
      ),
    ).toThrow('MenuRadioItem must be inside a MenuRadioGroup.');
  });
});
