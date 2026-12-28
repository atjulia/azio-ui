import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { axeViolations } from '../../../test/axe.js';
import { animationsSettled } from '../../../test/motion.js';
import { Button } from '../Button/index.js';
import { Input } from '../Input/index.js';
import { Select } from './Select.js';

describe('Select no navegador', () => {
  it.each(['sm', 'md', 'lg'] as const)('tamanho %s: mesma altura do Input e do Button', (size) => {
    render(
      <div style={{ display: 'flex' }}>
        <Select aria-label="Estado" size={size}>
          <option>Santa Catarina</option>
        </Select>
        <Input aria-label="Cidade" size={size} />
        <Button size={size}>Buscar</Button>
      </div>,
    );
    const heights = ['combobox', 'textbox', 'button'].map(
      (role) => screen.getByRole(role).getBoundingClientRect().height,
    );
    expect(new Set(heights).size).toBe(1);
  });

  it('uma opção longa não estoura a largura disponível', () => {
    render(
      <div style={{ inlineSize: 200 }}>
        <Select aria-label="Opção">
          <option>{'Texto muito longo '.repeat(20)}</option>
        </Select>
      </div>,
    );
    expect(screen.getByRole('combobox').getBoundingClientRect().width).toBe(200);
  });

  it.each(['ltr', 'rtl'])('o espaço da seta fica no fim da linha em %s', (dir) => {
    render(
      <div dir={dir}>
        <Select aria-label="Opção">
          <option>Uma</option>
        </Select>
      </div>,
    );
    const { paddingLeft, paddingRight } = getComputedStyle(screen.getByRole('combobox'));
    const [start, end] = dir === 'ltr' ? [paddingLeft, paddingRight] : [paddingRight, paddingLeft];
    expect(parseFloat(end)).toBeGreaterThan(parseFloat(start));
  });

  it('o texto provisório tem a cor de texto secundário até haver escolha', () => {
    render(
      <Select aria-label="Estado" placeholder="Selecione">
        <option value="sc">Santa Catarina</option>
      </Select>,
    );
    const select = screen.getByRole<HTMLSelectElement>('combobox');
    const color = () => {
      for (const animation of select.getAnimations()) animation.finish();
      return getComputedStyle(select).color;
    };
    const provisional = color();
    select.value = 'sc';
    expect(color()).not.toBe(provisional);
  });
});

// O Firefox ainda abre a lista do sistema, que o teste não alcança.
describe.runIf(CSS.supports('appearance', 'base-select'))('Lista estilizada do Select', () => {
  const Example = ({ onChange }: { onChange?: () => void }) => (
    <Select aria-label="Estado" placeholder="Selecione" required onChange={onChange}>
      <optgroup label="Sul">
        <option value="pr">Paraná</option>
        <option value="rs" disabled>
          Rio Grande do Sul
        </option>
        <option value="sc">Santa Catarina</option>
      </optgroup>
    </Select>
  );

  it('abre no clique, com a largura do campo, e a escolha chega ao formulário', async () => {
    const onChange = vi.fn();
    render(<Example onChange={onChange} />);
    const select = screen.getByRole<HTMLSelectElement>('combobox');
    await userEvent.click(select);
    expect(select.matches(':open')).toBe(true);
    await animationsSettled();

    const option = screen.getByText('Santa Catarina');
    const [field, box] = [select, option].map((element) => element.getBoundingClientRect());
    expect(box!.top).toBeGreaterThanOrEqual(field!.bottom);
    expect(field!.width - box!.width).toBeLessThan(20);

    await userEvent.click(option);
    expect(select).toHaveValue('sc');
    expect(select.matches(':open')).toBe(false);
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('em campo obrigatório, o texto provisório não aparece na lista', async () => {
    render(<Example />);
    await userEvent.click(screen.getByRole('combobox'));
    const provisional = screen.getByText('Selecione', { selector: 'option' });
    expect(provisional.getBoundingClientRect().height).toBe(0);
  });

  it('pelo teclado, as setas pulam a opção indisponível, e Enter escolhe', async () => {
    render(<Example />);
    const select = screen.getByRole<HTMLSelectElement>('combobox');
    await userEvent.click(select);
    screen.getByText('Paraná').focus();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(select).toHaveValue('sc');
    expect(select.matches(':open')).toBe(false);
  });

  it.each(['light', 'dark'])('aberta no tema %s, passa no axe', async (theme) => {
    document.documentElement.dataset['theme'] = theme;
    const { container } = render(
      <main style={{ background: 'var(--azio-color-bg-canvas)' }}>
        <Example />
      </main>,
    );
    await userEvent.click(screen.getByRole('combobox'));
    expect(await axeViolations(container)).toEqual([]);
  });
});
