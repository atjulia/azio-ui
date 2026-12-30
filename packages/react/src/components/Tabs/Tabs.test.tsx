import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Tab, TabList, TabPanel, Tabs } from './Tabs.js';
import type { TabsProps } from './Tabs.js';

function Example(props: Partial<TabsProps>) {
  return (
    <Tabs {...({ defaultValue: 'one', ...props } as TabsProps)}>
      <TabList aria-label="Sections">
        <Tab value="one">One</Tab>
        <Tab value="two" disabled>
          Two
        </Tab>
        <Tab value="with space">Three</Tab>
      </TabList>
      <TabPanel value="one">
        <input aria-label="Name" />
      </TabPanel>
      <TabPanel value="two">Panel two</TabPanel>
      <TabPanel value="with space">Panel three</TabPanel>
    </Tabs>
  );
}

const tab = (name: string) => screen.getByRole('tab', { name });

describe('Tabs', () => {
  it('links each tab to its panel and shows only the selected one', async () => {
    render(<Example />);
    expect(screen.getByRole('tablist', { name: 'Sections' })).toBeInTheDocument();
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1);

    await userEvent.click(tab('Three'));
    const panel = screen.getByRole('tabpanel', { name: 'Three' });
    expect(panel).toHaveTextContent('Panel three');
    expect(tab('Three')).toHaveAttribute('aria-selected', 'true');
    expect(tab('Three')).toHaveAttribute('aria-controls', panel.id);
    expect(panel.id).not.toContain(' ');
  });

  it('keeps what was typed in a hidden panel', async () => {
    render(<Example />);
    await userEvent.type(screen.getByLabelText('Name'), 'Ana');
    await userEvent.click(tab('Three'));
    await userEvent.click(tab('One'));
    expect(screen.getByLabelText('Name')).toHaveValue('Ana');
  });

  it('arrows, Home and End switch tabs, wrap around and skip the disabled one', async () => {
    const user = userEvent.setup();
    render(<Example />);
    tab('One').focus();
    for (const [key, name] of [
      ['{ArrowRight}', 'Three'],
      ['{ArrowRight}', 'One'],
      ['{ArrowLeft}', 'Three'],
      ['{Home}', 'One'],
      ['{End}', 'Three'],
    ] as const) {
      await user.keyboard(key);
      expect(tab(name)).toHaveFocus();
      expect(tab(name)).toHaveAttribute('aria-selected', 'true');
    }
  });

  it('does not use browser shortcuts, such as Alt+arrow', async () => {
    render(<Example />);
    tab('One').focus();
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
    expect(tab('One')).toHaveFocus();
  });

  it('controlled, only changes when the value changes', async () => {
    const onValueChange = vi.fn();
    const props = { value: 'one', defaultValue: undefined, onValueChange };
    const { rerender } = render(<Example {...props} />);
    await userEvent.click(tab('One'));
    expect(onValueChange).not.toHaveBeenCalled();

    await userEvent.click(tab('Three'));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('with space');
    expect(tab('One')).toHaveAttribute('aria-selected', 'true');

    rerender(<Example {...props} value="with space" />);
    expect(tab('Three')).toHaveAttribute('aria-selected', 'true');
  });

  it('preventDefault in the onClick of the tab prevents the switch', async () => {
    render(
      <Tabs defaultValue="a">
        <TabList aria-label="Sections">
          <Tab value="a">A</Tab>
          <Tab value="b" onClick={(event) => event.preventDefault()}>
            B
          </Tab>
        </TabList>
        <TabPanel value="a">Panel A</TabPanel>
        <TabPanel value="b">Panel B</TabPanel>
      </Tabs>,
    );
    await userEvent.click(tab('B'));
    expect(tab('A')).toHaveAttribute('aria-selected', 'true');
  });

  it('passes on ref and className', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Example ref={ref} className="custom" />);
    expect(ref.current).toHaveClass('azio-tabs', 'custom');
  });

  it('the list is a line, or a pill', () => {
    const { rerender } = render(
      <Tabs defaultValue="a">
        <TabList aria-label="Sections" />
      </Tabs>,
    );
    const list = screen.getByRole('tablist');
    expect(list).toHaveAttribute('data-variant', 'line');
    rerender(
      <Tabs defaultValue="a">
        <TabList aria-label="Sections" variant="pill" />
      </Tabs>,
    );
    expect(list).toHaveAttribute('data-variant', 'pill');
  });

  it('a Tab outside a Tabs explains the error', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Tab value="a">A</Tab>)).toThrow('Tab must be inside a Tabs.');
    vi.restoreAllMocks();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Example />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('ignores other keys and respects preventDefault in the onKeyDown of the list', async () => {
    const onKeyDown = vi.fn((event: React.KeyboardEvent) => event.preventDefault());
    render(
      <Tabs defaultValue="a">
        <TabList aria-label="Sections" onKeyDown={onKeyDown}>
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

  it.each([
    ['does not exist', 'nowhere'],
    ['is disabled', 'two'],
  ])('when the chosen tab %s, the keyboard still gets to the list', async (_, value) => {
    render(<Example defaultValue={value} />);
    expect(tab('One')).toHaveAttribute('aria-selected', 'false');
    await userEvent.tab();
    expect(tab('One')).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(tab('Three')).toHaveFocus();
    expect(tab('Three')).toHaveAttribute('aria-selected', 'true');
    expect(tab('One')).toHaveAttribute('tabindex', '-1');
  });

  it('TabList forwards the ref', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Tabs defaultValue="one">
        <TabList ref={ref} aria-label="Sections">
          <Tab value="one">One</Tab>
        </TabList>
      </Tabs>,
    );
    expect(ref.current).toBe(screen.getByRole('tablist'));
  });
});
