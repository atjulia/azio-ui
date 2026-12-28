import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { installDialogStub } from '../../../test/dialog.js';
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerConfirm,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from './Drawer.js';

installDialogStub();

/** Markup only. Closing, focus and layout are in `Drawer.browser.test.tsx`. */
describe('Drawer', () => {
  it('has the name of its title, and shows no question at first', async () => {
    const { container } = render(
      <Drawer open confirmClose className="mine">
        <DrawerHeader>
          <DrawerTitle>Edit</DrawerTitle>
          <DrawerClose label="Close" />
        </DrawerHeader>
        <DrawerBody>Content</DrawerBody>
        <DrawerFooter>Footer</DrawerFooter>
        <DrawerConfirm message="Leave without saving?" />
      </Drawer>,
    );
    expect(screen.getByRole('dialog', { name: 'Edit' })).toHaveClass('azio-drawer', 'mine');
    expect(screen.getByRole('button', { name: 'Close' })).toHaveClass('azio-icon-button');
    expect(screen.getByText('Footer')).toBeVisible();
    expect(screen.queryByText('Leave without saving?')).not.toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('explains the wrong composition', () => {
    expect(() => render(<DrawerFooter />)).toThrow(/must be inside a Drawer/);
  });
});
