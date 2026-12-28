import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { installDialogStub } from '../../../test/dialog.js';
import {
  Rollover,
  RolloverBody,
  RolloverClose,
  RolloverConfirm,
  RolloverFooter,
  RolloverHeader,
  RolloverTitle,
} from './Rollover.js';

installDialogStub();

/** Markup only. Closing, focus and layout are in `Rollover.browser.test.tsx`. */
describe('Rollover', () => {
  it('has the name of its title, and shows no question at first', async () => {
    const { container } = render(
      <Rollover open confirmClose className="mine">
        <RolloverHeader>
          <RolloverTitle>Edit</RolloverTitle>
          <RolloverClose label="Close" />
        </RolloverHeader>
        <RolloverBody>Content</RolloverBody>
        <RolloverFooter>Footer</RolloverFooter>
        <RolloverConfirm message="Leave without saving?" />
      </Rollover>,
    );
    expect(screen.getByRole('dialog', { name: 'Edit' })).toHaveClass('azio-rollover', 'mine');
    expect(screen.getByRole('button', { name: 'Close' })).toHaveClass('azio-icon-button');
    expect(screen.getByText('Footer')).toBeVisible();
    expect(screen.queryByText('Leave without saving?')).not.toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('explains the wrong composition', () => {
    expect(() => render(<RolloverFooter />)).toThrow(/must be inside a Rollover/);
  });
});
