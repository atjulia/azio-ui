import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { pressTab } from '../../../test/keyboard.js';
import { animationsSettled } from '../../../test/motion.js';
import { Tab, TabList, TabPanel, Tabs } from './Tabs.js';

const VALUES = Array.from({ length: 12 }, (_, index) => `Section ${index + 1}`);

function Example({ width = 300 }: { width?: number }) {
  return (
    <>
      <button>Before</button>
      <Tabs defaultValue="Section 1" style={{ inlineSize: width }}>
        <TabList aria-label="Sections">
          {VALUES.map((value) => (
            <Tab key={value} value={value}>
              {value}
            </Tab>
          ))}
        </TabList>
        {VALUES.map((value) => (
          <TabPanel key={value} value={value}>
            Content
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

describe('Tabs in the browser', () => {
  it('the Tab key enters the selected tab and goes on to the panel', async () => {
    render(<Example />);
    await userEvent.click(tab('Section 2'));
    screen.getByRole('button', { name: 'Before' }).focus();
    await pressTab();
    expect(tab('Section 2')).toHaveFocus();
    await pressTab();
    expect(screen.getByRole('tabpanel')).toHaveFocus();
  });

  it('the arrow points to the tab on that side in RTL', async () => {
    document.documentElement.dir = 'rtl';
    render(<Example />);
    tab('Section 1').focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(tab('Section 2')).toHaveFocus();
  });

  it('brings the tab chosen by keyboard into view', async () => {
    render(<Example />);
    const list = screen.getByRole('tablist').getBoundingClientRect();
    tab('Section 1').focus();
    await userEvent.keyboard('{End}');
    const last = tab('Section 12').getBoundingClientRect();
    expect(last.right).toBeLessThanOrEqual(list.right + 1);
    expect(last.left).toBeGreaterThanOrEqual(list.left - 1);
  });

  it('the line slides to the chosen tab and stops under it', async () => {
    // If the browser has no anchors, each tab has its own line.
    if (!CSS.supports('anchor-scope: all')) return;
    render(<Example width={700} />);
    const list = screen.getByRole('tablist');
    const line = () => {
      const { left, width } = getComputedStyle(list, '::after');
      return { left: parseFloat(left), width: parseFloat(width) };
    };
    // `offsetLeft` rounds; the line does not.
    const near = (value: number, expected: number) =>
      expect(Math.abs(value - expected)).toBeLessThanOrEqual(1);
    const target = tab('Section 4');
    near(line().left, tab('Section 1').offsetLeft);

    await userEvent.click(target);
    await animationsSettled();
    near(line().left, target.offsetLeft);
    near(line().width, target.offsetWidth);
  });
});
