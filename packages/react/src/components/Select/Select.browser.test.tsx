import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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
