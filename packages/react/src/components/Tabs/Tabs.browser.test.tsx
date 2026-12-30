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

  it.each(['line', 'pill'] as const)('the icon is centered with the text (%s)', (variant) => {
    render(
      <Tabs defaultValue="a">
        <TabList aria-label="Views" variant={variant}>
          <Tab value="a">
            <svg data-testid="icon" aria-hidden="true" /> <span data-testid="text">Preview</span>
          </Tab>
        </TabList>
      </Tabs>,
    );
    const middle = (id: string) => {
      const { top, height } = screen.getByTestId(id).getBoundingClientRect();
      return top + height / 2;
    };
    expect(Math.abs(middle('icon') - middle('text'))).toBeLessThanOrEqual(1);
  });

  it('the pill is as wide as its tabs, and scrolls when they do not fit', async () => {
    const example = (width: number) => (
      <div style={{ inlineSize: width }}>
        <Tabs defaultValue="Section 1">
          <TabList aria-label="Sections" variant="pill">
            {VALUES.slice(0, 4).map((value) => (
              <Tab key={value} value={value}>
                {value}
              </Tab>
            ))}
          </TabList>
        </Tabs>
      </div>
    );
    const { rerender } = render(example(900));
    const list = screen.getByRole('tablist');
    expect(list.offsetWidth).toBeLessThan(500);
    expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);

    rerender(example(200));
    expect(list.offsetWidth).toBe(200);
    tab('Section 1').focus();
    await userEvent.keyboard('{End}');
    const last = tab('Section 4').getBoundingClientRect();
    expect(last.right).toBeLessThanOrEqual(list.getBoundingClientRect().right + 1);
  });

  it('the mark of the pill is on the chosen tab', async () => {
    render(
      <Tabs defaultValue="Section 1">
        <TabList aria-label="Sections" variant="pill">
          {VALUES.slice(0, 3).map((value) => (
            <Tab key={value} value={value}>
              {value}
            </Tab>
          ))}
        </TabList>
      </Tabs>,
    );
    const list = screen.getByRole('tablist');
    const target = tab('Section 3');
    await userEvent.click(target);
    await animationsSettled();

    // One mark that slides, or one in each tab if the browser has no anchors.
    const slides = CSS.supports('anchor-scope: all');
    const mark = getComputedStyle(slides ? list : target, '::after');
    expect(mark.backgroundColor).not.toBe(getComputedStyle(list).backgroundColor);
    expect(Math.abs(parseFloat(mark.width) - target.offsetWidth)).toBeLessThanOrEqual(1);
    expect(Math.abs(parseFloat(mark.height) - target.offsetHeight)).toBeLessThanOrEqual(1);
    if (slides) expect(Math.abs(parseFloat(mark.left) - target.offsetLeft)).toBeLessThanOrEqual(1);
  });
});
