import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Tab, TabList, TabPanel, Tabs } from './Tabs.js';
import type { TabsProps } from './Tabs.js';

function Example(props: Partial<TabsProps>) {
  return (
    <Tabs {...({ defaultValue: 'um', ...props } as TabsProps)}>
      <TabList aria-label="Seções">
        <Tab value="um">Um</Tab>
        <Tab value="dois" disabled>
          Dois
        </Tab>
        <Tab value="com espaço">Três</Tab>
      </TabList>
      <TabPanel value="um">
        <input aria-label="Nome" />
      </TabPanel>
      <TabPanel value="dois">Painel dois</TabPanel>
      <TabPanel value="com espaço">Painel três</TabPanel>
    </Tabs>
  );
}

const tab = (name: string) => screen.getByRole('tab', { name });

describe('Tabs', () => {
  it('liga cada aba ao seu painel e mostra só o selecionado', async () => {
    render(<Example />);
    expect(screen.getByRole('tablist', { name: 'Seções' })).toBeInTheDocument();
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1);

    await userEvent.click(tab('Três'));
    const panel = screen.getByRole('tabpanel', { name: 'Três' });
    expect(panel).toHaveTextContent('Painel três');
    expect(tab('Três')).toHaveAttribute('aria-selected', 'true');
    expect(tab('Três')).toHaveAttribute('aria-controls', panel.id);
    expect(panel.id).not.toContain(' ');
  });

  it('mantém o que foi digitado em um painel oculto', async () => {
    render(<Example />);
    await userEvent.type(screen.getByLabelText('Nome'), 'Ana');
    await userEvent.click(tab('Três'));
    await userEvent.click(tab('Um'));
    expect(screen.getByLabelText('Nome')).toHaveValue('Ana');
  });

  it('setas, Home e End trocam de aba, dão a volta e pulam a desabilitada', async () => {
    const user = userEvent.setup();
    render(<Example />);
    tab('Um').focus();
    for (const [key, name] of [
      ['{ArrowRight}', 'Três'],
      ['{ArrowRight}', 'Um'],
      ['{ArrowLeft}', 'Três'],
      ['{Home}', 'Um'],
      ['{End}', 'Três'],
    ] as const) {
      await user.keyboard(key);
      expect(tab(name)).toHaveFocus();
      expect(tab(name)).toHaveAttribute('aria-selected', 'true');
    }
  });

  it('não usa atalhos do navegador, como Alt+seta', async () => {
    render(<Example />);
    tab('Um').focus();
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
    expect(tab('Um')).toHaveFocus();
  });

  it('controlado, só muda quando o valor muda', async () => {
    const onValueChange = vi.fn();
    const props = { value: 'um', defaultValue: undefined, onValueChange };
    const { rerender } = render(<Example {...props} />);
    await userEvent.click(tab('Um'));
    expect(onValueChange).not.toHaveBeenCalled();

    await userEvent.click(tab('Três'));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('com espaço');
    expect(tab('Um')).toHaveAttribute('aria-selected', 'true');

    rerender(<Example {...props} value="com espaço" />);
    expect(tab('Três')).toHaveAttribute('aria-selected', 'true');
  });

  it('preventDefault no onClick da aba impede a troca', async () => {
    render(
      <Tabs defaultValue="a">
        <TabList aria-label="Seções">
          <Tab value="a">A</Tab>
          <Tab value="b" onClick={(event) => event.preventDefault()}>
            B
          </Tab>
        </TabList>
        <TabPanel value="a">Painel A</TabPanel>
        <TabPanel value="b">Painel B</TabPanel>
      </Tabs>,
    );
    await userEvent.click(tab('B'));
    expect(tab('A')).toHaveAttribute('aria-selected', 'true');
  });

  it('repassa ref e className', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Example ref={ref} className="meu" />);
    expect(ref.current).toHaveClass('azio-tabs', 'meu');
  });

  it('Tab fora de um Tabs explica o erro', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Tab value="a">A</Tab>)).toThrow('Tab precisa estar dentro de um Tabs.');
    vi.restoreAllMocks();
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = render(<Example />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('ignora outras teclas e respeita preventDefault no onKeyDown da lista', async () => {
    const onKeyDown = vi.fn((event: React.KeyboardEvent) => event.preventDefault());
    render(
      <Tabs defaultValue="a">
        <TabList aria-label="Seções" onKeyDown={onKeyDown}>
          <Tab value="a">A</Tab>
          <Tab value="b">B</Tab>
        </TabList>
      </Tabs>,
    );
    tab('A').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(onKeyDown).toHaveBeenCalledOnce();
    expect(tab('A')).toHaveFocus();

    onKeyDown.mockImplementation(() => {});
    await userEvent.keyboard('x{ArrowDown}');
    expect(tab('A')).toHaveFocus();
  });
});
