import { render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { animationsSettled } from '../../../test/motion.js';
import { IconButton } from '../IconButton/index.js';
import { ListRowButton, ListRowLink, ListRowTitle } from '../List/index.js';
import { SortableList } from './SortableList.js';
import type { SortableListLabels, SortableListProps } from './SortableList.js';
import { SortableListRow } from './SortableListRow.js';

type Item = { id: string };

const labels: SortableListLabels = {
  move: (item) => `Move ${item}`,
  moveUp: 'Move up',
  moveDown: 'Move down',
  moveToTop: 'Move to the top',
  moveToBottom: 'Move to the bottom',
  moved: ({ item, position, total }) => `${item}: ${position} of ${total}`,
};

interface ExampleProps extends Partial<SortableListProps<Item>> {
  onMove?: SortableListProps<Item>['onChange'];
  initial?: string[];
}

function Example({ onMove, initial = ['One', 'Two', 'Three', 'Four'], ...props }: ExampleProps) {
  const [items, setItems] = useState<readonly Item[]>(() => initial.map((id) => ({ id })));
  return (
    <SortableList
      aria-label="Tasks"
      items={items}
      onChange={(next, move) => {
        setItems(next);
        onMove?.(next, move);
      }}
      getItemLabel={({ id }) => id}
      renderItem={({ id }) => (
        <SortableListRow>
          <ListRowTitle>{id}</ListRowTitle>
        </SortableListRow>
      )}
      labels={labels}
      {...props}
    />
  );
}

const order = () =>
  Array.from(document.querySelectorAll('.azio-list-row-title'), (title) => title.textContent);
const row = (id: string) => screen.getByText(id).closest<HTMLElement>('li')!;
const handle = (id: string) => screen.getByRole('button', { name: `Move ${id}` });

/** Drops on the top or the bottom quarter of the target. */
const drag = (source: HTMLElement, target: HTMLElement, at: 'top' | 'bottom' = 'top') => {
  const { width, height } = target.getBoundingClientRect();
  return userEvent.dragAndDrop(source, target, {
    targetPosition: { x: width / 2, y: height * (at === 'top' ? 0.2 : 0.8) },
  });
};

/** A drag event near the top or the bottom of the element. */
const fire = (type: string, element: Element, at: 'top' | 'bottom' = 'top') => {
  const { left, top, bottom } = element.getBoundingClientRect();
  element.dispatchEvent(
    new DragEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: left + 5,
      clientY: at === 'top' ? top + 5 : bottom - 5,
      dataTransfer: new DataTransfer(),
    }),
  );
};

describe('SortableList in the browser', () => {
  it.each([
    ['Four', 'One', 'top', ['Four', 'One', 'Two', 'Three'], 0],
    ['One', 'Four', 'bottom', ['Two', 'Three', 'Four', 'One'], 3],
    ['One', 'Two', 'bottom', ['Two', 'One', 'Three', 'Four'], 1],
    ['Three', 'Two', 'top', ['One', 'Three', 'Two', 'Four'], 1],
  ] as const)('drags %s to the place of %s (%s)', async (source, target, at, expected, to) => {
    const onMove = vi.fn();
    render(<Example onMove={onMove} />);
    await drag(row(source), row(target), at);
    expect(order()).toEqual(expected);
    expect(onMove).toHaveBeenCalledOnce();
    expect(onMove.mock.calls[0]![1]).toMatchObject({ item: { id: source }, to });
    expect(screen.getByRole('status')).toHaveTextContent(`${source}: ${to + 1} of 4`);
    expect(document.querySelector('[data-dragging], [data-drop]')).toBeNull();
  });

  it('dropping in the same place changes nothing', async () => {
    const onMove = vi.fn();
    render(<Example onMove={onMove} />);
    await drag(row('Two'), row('One'), 'bottom');
    await drag(row('Two'), row('Three'), 'top');
    expect(order()).toEqual(['One', 'Two', 'Three', 'Four']);
    expect(onMove).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it.each([
    ['a button', (id: string) => <ListRowButton>{id}</ListRowButton>],
    ['a link', (id: string) => <ListRowLink href="#somewhere">{id}</ListRowLink>],
  ])('a row covered by %s is dragged whole', async (_, title) => {
    render(
      <Example
        renderItem={({ id }) => (
          <SortableListRow>
            <ListRowTitle>{title(id)}</ListRowTitle>
          </SortableListRow>
        )}
      />,
    );
    await drag(screen.getByText('One'), row('Three'), 'bottom');
    expect(order()).toEqual(['Two', 'Three', 'One', 'Four']);
    expect(window.location.hash).toBe('');
  });

  it('after a drop, no row looks hovered until the mouse moves', async () => {
    render(
      <Example
        renderItem={({ id }) => (
          <SortableListRow>
            <ListRowTitle>
              <ListRowButton>{id}</ListRowButton>
            </ListRowTitle>
          </SortableListRow>
        )}
      />,
    );
    const isPlain = (id: string) =>
      getComputedStyle(row(id)).backgroundColor === 'rgba(0, 0, 0, 0)';
    /** After a drag, WebKit only notices the second move. */
    const hover = async (id: string) => {
      await userEvent.hover(screen.getByText('Two'));
      await userEvent.hover(screen.getByText(id));
    };
    // The browser still sees the mouse where the drag began, over the row that took the place.
    await hover('One');
    await expect.poll(() => isPlain('One')).toBe(false);
    fire('dragstart', row('One'));
    fire('drop', row('Four'), 'bottom');
    await expect.poll(order).toEqual(['Two', 'Three', 'Four', 'One']);
    await animationsSettled();
    expect(['One', 'Two', 'Three', 'Four'].filter((id) => !isPlain(id))).toEqual([]);

    await hover('Four');
    await expect.poll(() => isPlain('Four')).toBe(false);
  });

  it('a drop right after entering another element counts', async () => {
    render(<Example />);
    const { width, height } = row('Three').getBoundingClientRect();
    await userEvent.dragAndDrop(handle('One'), row('Three'), {
      targetPosition: { x: width / 2, y: height * 0.8 },
      steps: 2,
    });
    expect(order()).toEqual(['Two', 'Three', 'One', 'Four']);
  });

  it('is also dragged by the handle', async () => {
    render(<Example />);
    await drag(handle('One'), row('Two'), 'bottom');
    expect(order()).toEqual(['Two', 'One', 'Three', 'Four']);
  });

  it('in a field, the gesture selects text, even right after a drag', async () => {
    const onMove = vi.fn();
    render(
      <Example
        onMove={onMove}
        renderItem={({ id }) => (
          <SortableListRow>
            <ListRowTitle>{id}</ListRowTitle>
            <input aria-label={`Note ${id}`} defaultValue="some text" />
          </SortableListRow>
        )}
      />,
    );
    await drag(row('Two'), row('One'));
    onMove.mockClear();
    await drag(screen.getByRole('textbox', { name: 'Note One' }), row('Four'), 'bottom');
    expect(onMove).not.toHaveBeenCalled();
  });

  it('a line shows where the row goes, inside the list', async () => {
    render(<Example />);
    const line = (id: string) => {
      const { content, blockSize, insetBlockStart, insetBlockEnd } = getComputedStyle(
        row(id),
        '::after',
      );
      return content === 'none' ? null : { blockSize, insetBlockStart, insetBlockEnd };
    };
    fire('dragstart', row('Two'));
    await vi.waitFor(() => expect(row('Two')).toHaveAttribute('data-dragging'));

    fire('dragover', row('One'));
    await vi.waitFor(() => expect(row('One')).toHaveAttribute('data-drop', 'before'));
    expect(line('One')).toMatchObject({ blockSize: '2px', insetBlockStart: '0px' });

    fire('dragover', row('Four'));
    await vi.waitFor(() => expect(row('Four')).toHaveAttribute('data-drop', 'before'));
    expect(line('Four')).toMatchObject({ blockSize: '2px', insetBlockStart: '-1px' });

    fire('dragover', row('Four'), 'bottom');
    await vi.waitFor(() => expect(row('Four')).toHaveAttribute('data-drop', 'after'));
    expect(line('Four')).toMatchObject({ blockSize: '2px', insetBlockEnd: '0px' });

    // Beside itself, nothing would change.
    fire('dragover', row('Three'));
    await vi.waitFor(() => expect(document.querySelector('[data-drop]')).toBeNull());
    fire('dragend', row('Two'));
    await vi.waitFor(() => expect(document.querySelector('[data-dragging]')).toBeNull());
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
    await vi.waitFor(() => expect(row('One')).toHaveAttribute('data-dragging'));
    fire('dragover', row('Four'));
    await vi.waitFor(() => expect(row('Four')).toHaveAttribute('data-drop'));
    expect(onRender.mock.calls.flat()).toEqual(['One', 'Four']);
    fire('dragend', row('One'));
  });

  it('ignores what is dragged from outside, and from another list', async () => {
    const onMove = vi.fn();
    render(
      <>
        <div draggable>Outside</div>
        <Example initial={['A', 'B']} onMove={onMove} />
        <Example onMove={onMove} />
      </>,
    );
    await drag(screen.getByText('Outside'), row('One'));
    await drag(row('A'), row('Two'));
    expect(onMove).not.toHaveBeenCalled();
    expect(document.querySelector('[data-dragging], [data-drop]')).toBeNull();
  });

  it('from the keyboard, the menu moves, announces and keeps the focus on the row', async () => {
    render(<Example />);
    handle('Three').focus();
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(document.activeElement).toHaveTextContent('Move up'));
    await userEvent.keyboard('{Enter}');
    expect(order()).toEqual(['One', 'Three', 'Two', 'Four']);
    expect(handle('Three')).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Three: 2 of 4');

    // The same row again, from where the focus is.
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(document.activeElement).toHaveTextContent('Move up'));
    await userEvent.keyboard('{Enter}');
    expect(order()).toEqual(['Three', 'One', 'Two', 'Four']);
    expect(handle('Three')).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Three: 1 of 4');
  });

  it.each([
    ['Move up', 'Three', ['One', 'Three', 'Two', 'Four']],
    ['Move down', 'One', ['Two', 'One', 'Three', 'Four']],
    ['Move to the top', 'Three', ['Three', 'One', 'Two', 'Four']],
    ['Move to the bottom', 'Two', ['One', 'Three', 'Four', 'Two']],
  ])('%s, from the menu', async (action, id, expected) => {
    render(<Example />);
    await userEvent.click(handle(id));
    await userEvent.click(within(row(id)).getByRole('menuitem', { name: action }));
    expect(order()).toEqual(expected);
    expect(handle(id)).toHaveFocus();
  });

  it('at the ends, the moves that make no sense are unavailable', async () => {
    render(<Example />);
    const unavailable = (id: string) =>
      within(row(id))
        .getAllByRole('menuitem')
        .filter((item) => item.getAttribute('aria-disabled') === 'true')
        .map((item) => item.textContent);
    await userEvent.click(handle('One'));
    expect(unavailable('One')).toEqual(['Move up', 'Move to the top']);
    await userEvent.click(handle('Four'));
    expect(unavailable('Four')).toEqual(['Move down', 'Move to the bottom']);
  });

  it('a list inside a row moves its own items', async () => {
    const onOuter = vi.fn();
    const onInner = vi.fn();
    render(
      <Example
        initial={['One', 'Two']}
        onMove={onOuter}
        renderItem={({ id }) => (
          <SortableListRow>
            <ListRowTitle>{id}</ListRowTitle>
            <Example initial={[`${id} a`, `${id} b`]} onMove={onInner} aria-label={id} />
          </SortableListRow>
        )}
      />,
    );
    await drag(row('One b'), row('One a'));
    expect(order()).toEqual(['One', 'One b', 'One a', 'Two', 'Two a', 'Two b']);
    expect(onInner).toHaveBeenCalledOnce();
    expect(onOuter).not.toHaveBeenCalled();
    await drag(handle('Two'), row('One'));
    expect(order()).toEqual(['Two', 'Two a', 'Two b', 'One', 'One b', 'One a']);
    expect(onOuter).toHaveBeenCalledOnce();
  });

  it('on a narrow screen, long names wrap and the handle stays in view', async () => {
    await page.viewport(320, 500);
    const name = 'Write the text of the presentation page, with what the customers said';
    render(
      <Example
        initial={[name, 'Two']}
        renderItem={({ id }) => (
          <SortableListRow
            start={<input type="checkbox" aria-label={`Complete ${id}`} />}
            meta="March 20"
            end={
              <IconButton size="sm" variant="ghost" label={`Options of ${id}`}>
                <svg width="16" height="16" />
              </IconButton>
            }
          >
            <ListRowTitle>{id}</ListRowTitle>
          </SortableListRow>
        )}
      />,
    );
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
    const box = handle(name).getBoundingClientRect();
    const list = screen.getByRole('list').getBoundingClientRect();
    expect(box.right).toBeLessThanOrEqual(list.right);
    expect(box.top).toBeGreaterThanOrEqual(row(name).getBoundingClientRect().top);
    await page.viewport(800, 500);
  });
});
