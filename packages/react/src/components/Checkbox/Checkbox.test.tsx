import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Field, FieldError } from '../Field/index.js';
import { Label } from '../Label/index.js';
import { Checkbox } from './Checkbox.js';

describe('Checkbox', () => {
  it('alterna por clique no rótulo e pela tecla Espaço', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Field orientation="horizontal">
        <Checkbox onChange={onChange} />
        <Label>Aceito os termos</Label>
      </Field>,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Aceito os termos' });

    await user.click(screen.getByText('Aceito os termos'));
    expect(checkbox).toBeChecked();

    checkbox.focus();
    await user.keyboard(' ');
    expect(checkbox).not.toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('recebe obrigatório, inválido e erro do Field', () => {
    render(
      <Field orientation="horizontal" invalid required>
        <Checkbox />
        <Label>Aceito os termos</Label>
        <FieldError>Aceite para continuar.</FieldError>
      </Field>,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Aceito os termos' });
    expect(checkbox).toBeRequired();
    expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    expect(checkbox).toHaveAccessibleDescription('Aceite para continuar.');
  });

  it('desabilitado, não alterna', async () => {
    const user = userEvent.setup();
    render(<Checkbox aria-label="Opção" disabled />);
    await user.click(screen.getByRole('checkbox'));
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('"selecionar todos": o estado misto acompanha a seleção', async () => {
    const user = userEvent.setup();

    function SelectAll() {
      const [selected, setSelected] = useState({ a: true, b: false });
      const count = Object.values(selected).filter(Boolean).length;
      return (
        <>
          <Checkbox
            aria-label="Todos"
            checked={count === 2}
            indeterminate={count === 1}
            onChange={(e) => setSelected({ a: e.target.checked, b: e.target.checked })}
          />
          <Checkbox
            aria-label="A"
            checked={selected.a}
            onChange={(e) => setSelected((prev) => ({ ...prev, a: e.target.checked }))}
          />
        </>
      );
    }

    render(<SelectAll />);
    const all = screen.getByRole('checkbox', { name: 'Todos' });
    expect(all).toBePartiallyChecked();

    await user.click(all);
    expect(all).toBeChecked();
    expect(all).not.toBePartiallyChecked();

    await user.click(screen.getByRole('checkbox', { name: 'A' }));
    expect(all).toBePartiallyChecked();
  });

  it('reaplica o estado misto quando o clique não muda a prop', async () => {
    const user = userEvent.setup();

    function AlwaysMixed() {
      const [, setClicks] = useState(0);
      return <Checkbox aria-label="Misto" indeterminate onChange={() => setClicks((n) => n + 1)} />;
    }

    render(<AlwaysMixed />);
    await user.click(screen.getByRole('checkbox'));
    expect(screen.getByRole('checkbox')).toBePartiallyChecked();
  });

  it('aceita ref em objeto e em função, e combina className', () => {
    const objectRef = createRef<HTMLInputElement>();
    const callbackRef = vi.fn();
    render(
      <>
        <Checkbox aria-label="A" ref={objectRef} className="custom" />
        <Checkbox aria-label="B" ref={callbackRef} />
      </>,
    );
    expect(objectRef.current).toBe(screen.getByRole('checkbox', { name: 'A' }));
    expect(objectRef.current).toHaveClass('azio-checkbox', 'custom');
    expect(callbackRef).toHaveBeenCalledWith(screen.getByRole('checkbox', { name: 'B' }));
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = render(
      <Field orientation="horizontal" invalid required>
        <Checkbox indeterminate />
        <Label>Aceito os termos</Label>
        <FieldError>Aceite para continuar.</FieldError>
      </Field>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
