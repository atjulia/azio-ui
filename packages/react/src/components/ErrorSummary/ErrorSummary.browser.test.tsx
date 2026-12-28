import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Field } from '../Field/Field.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { ErrorSummary } from './ErrorSummary.js';

const inView = (element: Element) => {
  const { top, bottom } = element.getBoundingClientRect();
  return top >= 0 && bottom <= window.innerHeight;
};

function LongForm({ submitCount }: { submitCount: number }) {
  return (
    <>
      <ErrorSummary
        title="Fix 1 field"
        errors={submitCount ? [{ fieldId: 'city', message: 'Enter the city.' }] : []}
        submitCount={submitCount}
      />
      <div style={{ blockSize: 1500 }} />
      <Field id="city">
        <Label>City</Label>
        <Input />
      </Field>
      <div style={{ blockSize: 1500 }} />
    </>
  );
}

it('submitting scrolls to the summary, and the link scrolls to the field with its label in view', async () => {
  const { rerender } = render(<LongForm submitCount={0} />);
  window.scrollTo(0, document.documentElement.scrollHeight);

  rerender(<LongForm submitCount={1} />);
  const summary = screen.getByRole('group', { name: 'Fix 1 field' });
  expect(summary).toHaveFocus();
  expect(inView(summary)).toBe(true);

  screen.getByRole('link', { name: 'Enter the city.' }).focus();
  await userEvent.keyboard('{Enter}');
  expect(screen.getByLabelText('City')).toHaveFocus();
  expect(inView(screen.getByText('City'))).toBe(true);
  expect(inView(screen.getByLabelText('City'))).toBe(true);
  expect(location.hash).toBe('');
});
