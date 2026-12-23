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
        title="Corrija 1 campo"
        errors={submitCount ? [{ fieldId: 'cidade', message: 'Informe a cidade.' }] : []}
        submitCount={submitCount}
      />
      <div style={{ blockSize: 1500 }} />
      <Field id="cidade">
        <Label>Cidade</Label>
        <Input />
      </Field>
      <div style={{ blockSize: 1500 }} />
    </>
  );
}

it('o envio rola até o resumo, e o link rola até o campo com o rótulo à vista', async () => {
  const { rerender } = render(<LongForm submitCount={0} />);
  window.scrollTo(0, document.documentElement.scrollHeight);

  rerender(<LongForm submitCount={1} />);
  const summary = screen.getByRole('group', { name: 'Corrija 1 campo' });
  expect(summary).toHaveFocus();
  expect(inView(summary)).toBe(true);

  screen.getByRole('link', { name: 'Informe a cidade.' }).focus();
  await userEvent.keyboard('{Enter}');
  expect(screen.getByLabelText('Cidade')).toHaveFocus();
  expect(inView(screen.getByText('Cidade'))).toBe(true);
  expect(inView(screen.getByLabelText('Cidade'))).toBe(true);
  expect(location.hash).toBe('');
});
