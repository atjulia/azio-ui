import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { pressTab } from '../../../test/keyboard.js';
import { Tab, TabList, TabPanel, Tabs } from './Tabs.js';

const VALUES = Array.from({ length: 12 }, (_, index) => `Seção ${index + 1}`);

function Example({ width = 300 }: { width?: number }) {
  return (
    <>
      <button>Antes</button>
      <Tabs defaultValue="Seção 1" style={{ inlineSize: width }}>
        <TabList aria-label="Seções">
          {VALUES.map((value) => (
            <Tab key={value} value={value}>
              {value}
            </Tab>
          ))}
        </TabList>
        {VALUES.map((value) => (
          <TabPanel key={value} value={value}>
            Conteúdo
          </TabPanel>
        ))}
      </Tabs>
    </>
  );
}

const tab = (name: string) => screen.getByRole('tab', { name });

afterEach(() => {
  document.documentElement.dir = '';
});

describe('Tabs no navegador', () => {
  it('Tab entra na aba selecionada e segue para o painel', async () => {
    render(<Example />);
    await userEvent.click(tab('Seção 2'));
    screen.getByRole('button', { name: 'Antes' }).focus();
    await pressTab();
    expect(tab('Seção 2')).toHaveFocus();
    await pressTab();
    expect(screen.getByRole('tabpanel')).toHaveFocus();
  });

  it('a seta aponta para a aba que está daquele lado em RTL', async () => {
    document.documentElement.dir = 'rtl';
    render(<Example />);
    tab('Seção 1').focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(tab('Seção 2')).toHaveFocus();
  });

  it('traz para a parte visível a aba escolhida pelo teclado', async () => {
    render(<Example />);
    const list = screen.getByRole('tablist').getBoundingClientRect();
    tab('Seção 1').focus();
    await userEvent.keyboard('{End}');
    const last = tab('Seção 12').getBoundingClientRect();
    expect(last.right).toBeLessThanOrEqual(list.right + 1);
    expect(last.left).toBeGreaterThanOrEqual(list.left - 1);
  });
});
