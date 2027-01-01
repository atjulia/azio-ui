import { render, screen, waitFor, within } from '@testing-library/react';
import { useState } from 'react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { ListRowTitle } from '../List/index.js';
import { SortableList } from './SortableList.js';
import { SortableListGroup } from './SortableListGroup.js';
import type { SortableListGroupLabels, SortableListGroupProps } from './SortableListGroup.js';
import { SortableListRow } from './SortableListRow.js';

const labels: SortableListGroupLabels = {
  move: (item) => `Move ${item}`,
  moveTo: (list) => `Move to ${list}`,
  moveUp: 'Move up',
  moveDown: 'Move down',
  moveToTop: 'Move to the top',
  moveToBottom: 'Move to the bottom',
  moved: ({ item, list, position, total }) => `${item}: ${list}, ${position} of ${total}`,
  empty: 'Nothing here',
};

interface Stage {
  id: string;
  title: string;
  done: boolean;
  items: { id: string }[];
}

const stage = (title: string, ...items: string[]): Stage => ({
  id: title.toLowerCase(),
  title,
  done: title === 'Plan',
  items: items.map((id) => ({ id })),
});

interface ExampleProps extends Partial<SortableListGroupProps<Stage>> {
  onMove?: SortableListGroupProps<Stage>['onChange'];
  initial?: Stage[];
}

function Example({
  onMove,
  initial = [stage('Plan', 'One', 'Two', 'Three'), stage('Build', 'Four', 'Five'), stage('Ship')],
  ...props
}: ExampleProps) {
  const [lists, setLists] = useState<readonly Stage[]>(initial);
  return (
    <SortableListGroup
      lists={lists}
      onChange={(next, move) => {
        setLists(next);
        onMove?.(next, move);
      }}
      getItemLabel={({ id }) => id}
      renderItem={({ id }) => (
        <SortableListRow>
          <ListRowTitle>{id}</ListRowTitle>
        </SortableListRow>
      )}
      renderList={({ title }, rows) => (
        <section aria-label={title}>
          <h2>{title}</h2>
          {rows}
          <input aria-label={`New in ${title}`} />
        </section>
      )}
      labels={labels}
      {...props}
    />
  );
}

/** Such as `One Two | Three`. */
const order = () =>
  Array.from(document.querySelectorAll('section'), (section) =>
    Array.from(section.querySelectorAll('.azio-list-row-title'), (title) => title.textContent).join(
      ' ',
    ),
  ).join(' | ');
const section = (title: string) => screen.getByRole('region', { name: title });
const row = (id: string) => screen.getByText(id).closest<HTMLElement>('li')!;
const handle = (id: string) => screen.getByRole('button', { name: `Move ${id}` });

const drag = (source: HTMLElement, target: HTMLElement, at = 0.2, steps?: number) => {
  const { width, height } = target.getBoundingClientRect();
  return userEvent.dragAndDrop(source, target, {
    targetPosition: { x: width / 2, y: height * at },
    steps,
  });
};

const fire = (type: string, element: Element) => {
  const { left, top } = element.getBoundingClientRect();
  element.dispatchEvent(
    new DragEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: left + 5,
      clientY: top + 5,
      dataTransfer: new DataTransfer(),
    }),
  );
};

// Everything in view: to reach a target outside it, the simulated drag scrolls the page before it starts.
beforeAll(() => page.viewport(800, 900));
afterAll(() => page.viewport(800, 500));

describe('SortableListGroup in the browser', () => {
  it.each([
    ['Two', () => row('Four'), 0.2, 'One Three | Two Four Five | ', 'build', 0],
    ['Two', () => row('Five'), 0.8, 'One Three | Four Five Two | ', 'build', 2],
    ['Five', () => row('Two'), 0.2, 'One Five Two Three | Four | ', 'plan', 1],
    ['One', () => screen.getByText('Nothing here'), 0.5, 'Two Three | Four Five | One', 'ship', 0],
    ['Three', () => row('One'), 0.2, 'Three One Two | Four Five | ', 'plan', 0],
  ] as const)('drags %s to its new place', async (id, target, at, expected, to, index) => {
    const onMove = vi.fn();
    render(<Example onMove={onMove} />);
    await drag(row(id), target(), at);
    expect(order()).toBe(expected);
    expect(onMove).toHaveBeenCalledOnce();
    expect(onMove.mock.calls[0]![1]).toMatchObject({ item: { id }, to, index });
    expect(document.querySelector('[data-dragging], [data-drop], [data-over]')).toBeNull();
  });

  it('takes what is dropped on the title, at the start, and after the list, at the end', async () => {
    render(<Example />);
    await drag(row('One'), screen.getByRole('heading', { name: 'Build' }), 0.5);
    expect(order()).toBe('Two Three | One Four Five | ');
    const field = screen.getByRole<HTMLInputElement>('textbox', { name: 'New in Build' });
    await drag(row('Two'), field, 0.5);
    expect(order()).toBe('Three | One Four Five Two | ');
    // The browser would have put the name of the item in the field.
    expect(field.value).toBe('');
  });

  it('a drop right after entering another list counts', async () => {
    render(<Example />);
    await drag(row('One'), row('Five'), 0.8, 2);
    expect(order()).toBe('Two Three | Four Five One | ');
  });

  it('keeps the other data of each list', async () => {
    const onMove = vi.fn<NonNullable<ExampleProps['onMove']>>();
    render(<Example onMove={onMove} />);
    await drag(row('One'), row('Four'));
    expect(onMove.mock.calls[0]![0].map(({ done }) => done)).toEqual([true, false, false]);
  });

  it('shows where it goes, in one list at a time', async () => {
    render(<Example />);
    fire('dragstart', row('One'));
    await waitFor(() => expect(row('One')).toHaveAttribute('data-dragging'));
    fire('dragover', row('Four'));
    await waitFor(() => expect(row('Four')).toHaveAttribute('data-drop', 'before'));
    fire('dragover', screen.getByText('Nothing here'));
    await waitFor(() => expect(screen.getByText('Nothing here')).toHaveAttribute('data-over'));
    expect(document.querySelector('[data-drop]')).toBeNull();
    fire('dragend', row('One'));
    await waitFor(() => expect(document.querySelector('[data-over]')).toBeNull());
  });

  it('while dragging, renders only the rows that change', async () => {
    const onRender = vi.fn();
    render(
      <Example
        renderItem={({ id }) => {
          onRender(id);
          return (
            <SortableListRow>
              <ListRowTitle>{id}</ListRowTitle>
            </SortableListRow>
          );
        }}
      />,
    );
    onRender.mockClear();
    fire('dragstart', row('One'));
    await waitFor(() => expect(row('One')).toHaveAttribute('data-dragging'));
    fire('dragover', row('Five'));
    await waitFor(() => expect(row('Five')).toHaveAttribute('data-drop'));
    expect(onRender.mock.calls.flat()).toEqual(['One', 'Five']);
    fire('dragend', row('One'));
  });

  it('from the keyboard, the menu takes it to the end of another list, announces, and the focus goes along', async () => {
    render(<Example />);
    const choose = async (id: string, action: string) => {
      handle(id).focus();
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(document.activeElement).toHaveAttribute('role', 'menuitem'));
      const names = within(row(id))
        .getAllByRole('menuitem')
        .map((item) => item.textContent);
      await userEvent.keyboard(`${'{ArrowDown}'.repeat(names.indexOf(action))}{Enter}`);
    };
    await choose('Two', 'Move to Build');
    expect(order()).toBe('One Three | Four Five Two | ');
    expect(handle('Two')).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Two: Build, 3 of 3');

    await choose('Two', 'Move to Ship');
    expect(order()).toBe('One Three | Four Five | Two');
    expect(handle('Two')).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Two: Ship, 1 of 1');

    // It was the only one there: the list is empty again.
    await choose('Two', 'Move to Plan');
    expect(order()).toBe('One Three Two | Four Five | ');
    expect(handle('Two')).toHaveFocus();
    expect(within(section('Ship')).getByText('Nothing here')).toBeVisible();
  });

  it('within its list, the menu moves as in a single one', async () => {
    render(<Example />);
    await userEvent.click(handle('Three'));
    await userEvent.click(within(row('Three')).getByRole('menuitem', { name: 'Move to the top' }));
    expect(order()).toBe('Three One Two | Four Five | ');
    expect(screen.getByRole('status')).toHaveTextContent('Three: Plan, 1 of 3');
  });

  it('does not exchange items with lists outside the group', async () => {
    const onMove = vi.fn();
    const onOther = vi.fn();
    render(
      <>
        <Example onMove={onMove} />
        <SortableList
          items={[{ id: 'A' }, { id: 'B' }]}
          onChange={onOther}
          getItemLabel={({ id }) => id}
          renderItem={({ id }) => (
            <SortableListRow>
              <ListRowTitle>{id}</ListRowTitle>
            </SortableListRow>
          )}
          labels={{ ...labels, moved: () => '' }}
        />
      </>,
    );
    await drag(row('One'), row('B'));
    await drag(row('A'), row('Four'));
    expect(onMove).not.toHaveBeenCalled();
    expect(onOther).not.toHaveBeenCalled();
  });

  it('on a narrow screen, nothing goes past the edge', async () => {
    await page.viewport(320, 600);
    const name = 'Write the text of the presentation page, with what the customers said';
    render(<Example initial={[stage('Plan', name), stage('Build')]} />);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
    await userEvent.click(handle(name));
    const menu = within(row(name)).getByRole('menu').getBoundingClientRect();
    expect(menu.left).toBeGreaterThanOrEqual(0);
    expect(menu.right).toBeLessThanOrEqual(320);
    await page.viewport(800, 900);
  });
});
