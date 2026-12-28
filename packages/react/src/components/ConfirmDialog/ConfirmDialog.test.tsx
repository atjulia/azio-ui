import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { installDialogStub } from '../../../test/dialog.js';
import { Field } from '../Field/index.js';
import { Input } from '../Input/index.js';
import { Label } from '../Label/index.js';
import { ConfirmDialog } from './ConfirmDialog.js';
import type { ConfirmDialogProps } from './ConfirmDialog.js';

installDialogStub();

const props = {
  open: true,
  title: 'Delete the Website project?',
  description: 'This cannot be undone.',
  confirmLabel: 'Delete project',
  cancelLabel: 'Cancel',
  onConfirm: () => {},
} satisfies ConfirmDialogProps;

const password = (
  <Field required>
    <Label>Password</Label>
    <Input type="password" name="password" />
  </Field>
);

describe('ConfirmDialog', () => {
  it('is an alert dialog with name and description, and cancel comes first', async () => {
    const { container } = render(<ConfirmDialog {...props} />);
    const dialog = screen.getByRole('alertdialog', { name: props.title });
    expect(dialog).toHaveAccessibleDescription(props.description);
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Cancel',
      'Delete project',
    ]);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('confirms without closing: the application decides when', async () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();
    render(<ConfirmDialog {...props} onConfirm={onConfirm} onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: 'Delete project' }));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('alertdialog')).toHaveAttribute('open');
  });

  it('does not confirm again while loading', async () => {
    const onConfirm = vi.fn();
    render(<ConfirmDialog {...props} onConfirm={onConfirm} loading />);
    await userEvent.click(screen.getByRole('button', { name: 'Delete project' }));
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('only confirms with the required field filled in, and hands over its value', async () => {
    const received: unknown[] = [];
    render(
      <ConfirmDialog
        {...props}
        onConfirm={(event) => received.push(new FormData(event.currentTarget).get('password'))}
      >
        {password}
      </ConfirmDialog>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Delete project' }));
    expect(received).toEqual([]);
    await userEvent.type(screen.getByLabelText(/Password/), 'example{Enter}');
    expect(received).toEqual(['example']);
  });

  it('forgets what was typed when it closes', async () => {
    const { rerender } = render(<ConfirmDialog {...props}>{password}</ConfirmDialog>);
    await userEvent.type(screen.getByLabelText(/Password/), 'example');
    rerender(
      <ConfirmDialog {...props} open={false}>
        {password}
      </ConfirmDialog>,
    );
    expect(screen.getByLabelText(/Password/)).toHaveValue('');
  });
});
