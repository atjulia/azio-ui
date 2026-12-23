import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Field, FieldDescription, FieldError } from '../Field/index.js';
import { Label } from '../Label/index.js';
import { Select } from './Select.js';

const options = (
  <>
    <option value="sc">Santa Catarina</option>
    <option value="sp">São Paulo</option>
  </>
);
const select = () => screen.getByRole<HTMLSelectElement>('combobox');

describe('Select', () => {
  it('escolhe uma opção e dispara onChange (não controlado)', async () => {
    const onChange = vi.fn();
    render(
      <Select aria-label="Estado" defaultValue="sc" onChange={onChange}>
        {options}
      </Select>,
    );
    expect(select()).toHaveDisplayValue('Santa Catarina');
    await userEvent.selectOptions(select(), 'São Paulo');
    expect(select()).toHaveValue('sp');
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('funciona controlado', async () => {
    render(
      <Select aria-label="Estado" value="sc" onChange={() => {}}>
        {options}
      </Select>,
    );
    await userEvent.selectOptions(select(), 'sp');
    expect(select()).toHaveValue('sc');
  });

  it('recebe do Field o rótulo, a descrição e os estados', async () => {
    const { container } = render(
      <Field invalid required>
        <Label>Estado</Label>
        <Select placeholder="Selecione">{options}</Select>
        <FieldDescription>Da empresa.</FieldDescription>
        <FieldError>Escolha o estado.</FieldError>
      </Field>,
    );
    expect(screen.getByRole('combobox', { name: 'Estado' })).toBe(select());
    expect(select()).toHaveAccessibleDescription('Da empresa. Escolha o estado.');
    expect(select()).toBeRequired();
    expect(select()).toBeInvalid();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('placeholder obrigatório começa escolhido, não vale como resposta e sai da lista', async () => {
    render(
      <Select aria-label="Estado" placeholder="Selecione" required>
        {options}
      </Select>,
    );
    expect(select()).toHaveDisplayValue('Selecione');
    expect(select().validity.valueMissing).toBe(true);
    expect(screen.getByText('Selecione')).toHaveAttribute('hidden');
    await userEvent.selectOptions(select(), 'sp');
    expect(select().validity.valid).toBe(true);
  });

  it('placeholder opcional continua na lista, para desfazer a escolha', async () => {
    render(
      <Select aria-label="Estado" placeholder="Selecione" defaultValue="sp">
        {options}
      </Select>,
    );
    expect(select()).toHaveValue('sp');
    expect(screen.getByText('Selecione')).not.toHaveAttribute('hidden');
    await userEvent.selectOptions(select(), 'Selecione');
    expect(select()).toHaveValue('');
  });

  it('envia o valor e volta ao inicial no reset do formulário', async () => {
    render(
      <form>
        <Select aria-label="Estado" name="estado" placeholder="Selecione" required>
          {options}
        </Select>
      </form>,
    );
    const form = select().form!;
    await userEvent.selectOptions(select(), 'sp');
    expect(new FormData(form).get('estado')).toBe('sp');
    form.reset();
    expect(select()).toHaveDisplayValue('Selecione');
  });

  it('repassa a ref ao select e className ao contêiner', () => {
    const ref = createRef<HTMLSelectElement>();
    render(
      <Select aria-label="Estado" ref={ref} className="custom">
        {options}
      </Select>,
    );
    expect(ref.current).toBe(select());
    expect(select().parentElement).toHaveClass('azio-select', 'custom');
  });

  it('sem nome acessível, o axe acusa', async () => {
    const { container } = render(<Select>{options}</Select>);
    const violations = await axeViolations(container);
    expect(violations.map(({ id }) => id)).toContain('select-name');
  });
});
