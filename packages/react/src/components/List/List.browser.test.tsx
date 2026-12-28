import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Carousel } from '../Carousel/index.js';
import { CheckCircle } from '../CheckCircle/index.js';
import { ProgressBar } from '../ProgressBar/index.js';
import { Stat, StatStrip } from '../StatStrip/index.js';
import { List, ListRow, ListRowButton, ListRowTitle } from './List.js';

const box = (element: Element) => element.getBoundingClientRect();
const at = (element: Element, x: number, y: number) =>
  document.elementFromPoint(box(element).left + x, box(element).top + y) as HTMLElement;

function setup(width: number) {
  const onOpen = vi.fn();
  render(
    <div style={{ inlineSize: width }}>
      <List aria-label="Tasks">
        <ListRow
          start={<CheckCircle label="Complete" />}
          meta={<span>Due on March 12</span>}
          end={<button>Options</button>}
        >
          <ListRowTitle>
            <ListRowButton onClick={onOpen}>Send the contract</ListRowButton>
          </ListRowTitle>
        </ListRow>
      </List>
    </div>,
  );
  return onOpen;
}

it('the whole row opens, and the other controls stay on their own', () => {
  const onOpen = setup(700);
  const row = screen.getByRole('listitem');
  at(row, 400, 8).click();
  expect(onOpen).toHaveBeenCalledOnce();

  const circle = screen.getByRole('checkbox');
  expect(box(circle).width).toBe(40);
  expect(box(circle).height).toBe(40);
  at(circle, 2, 20).click();
  expect(circle).toBeChecked();
  expect(onOpen).toHaveBeenCalledOnce();
});

it('the data is beside the content, and goes below it without room', () => {
  setup(700);
  const [title, meta] = [screen.getByText('Send the contract'), screen.getByText(/Due/)];
  expect(box(meta).top).toBeLessThan(box(title).bottom);
});

it('with little width, the data goes below the content and the action stays at the end', () => {
  setup(320);
  const [title, meta] = [screen.getByText('Send the contract'), screen.getByText(/Due/)];
  expect(box(meta).top).toBeGreaterThanOrEqual(box(title).bottom);
  expect(box(screen.getByText('Options')).left).toBeGreaterThan(box(meta).right);
});

it.each([
  [900, 1],
  [320, 2],
])('StatStrip at %spx has %s lines', (width, lines) => {
  render(
    <div style={{ inlineSize: width }}>
      <StatStrip>
        {['A', 'B', 'C', 'D'].map((label) => (
          <Stat key={label} label={label}>
            1
          </Stat>
        ))}
      </StatStrip>
    </div>,
  );
  const tops = screen.getAllByRole('term').map((term) => box(term).top);
  expect(new Set(tops).size).toBe(lines);
});

it('each part of the ProgressBar has a proportional width', () => {
  const { container } = render(
    <div style={{ inlineSize: 402 }}>
      <ProgressBar
        label="A"
        valueText="x"
        parts={[
          { total: 3, done: 1 },
          { total: 1, done: 0 },
        ]}
      />
    </div>,
  );
  const [first, second] = container.querySelectorAll('.azio-progress-bar__part');
  expect(box(first!).width / box(second!).width).toBeCloseTo(3, 1);
});

it('StatStrip and Carousel do not vanish in a parent with the width of the content', () => {
  render(
    <div style={{ display: 'inline-block' }}>
      <StatStrip>
        <Stat label="A">1</Stat>
      </StatStrip>
      <Carousel title="Templates" previousLabel="Previous" nextLabel="Next">
        <p>One</p>
      </Carousel>
    </div>,
  );
  expect(box(screen.getByRole('term')).width).toBeGreaterThan(100);
  expect(box(screen.getByRole('region')).width).toBeGreaterThan(100);
});
