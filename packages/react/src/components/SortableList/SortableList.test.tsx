import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { ListRow } from '../List/index.js';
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

function renderList(props?: Partial<SortableListProps<Item>>) {
  return render(
    <SortableList
      aria-label="Tasks"
      items={[{ id: 'One' }, { id: 'Two' }, { id: 'Three' }]}
      onChange={() => {}}
      getItemLabel={({ id }) => id}
      renderItem={({ id }) => <SortableListRow>{id}</SortableListRow>}
      labels={labels}
      {...props}
    />,
  );
}

afterEach(() => vi.restoreAllMocks());

describe('SortableList', () => {
  it('is a named list, and each row has a handle after its own actions', () => {
    renderList({
      renderItem: ({ id }) => (
        <SortableListRow start="start" meta="meta" end={<button>Options</button>}>
          {id}
        </SortableListRow>
      ),
    });
    expect(screen.getByRole('list', { name: 'Tasks' })).toBeInTheDocument();
    const [first] = screen.getAllByRole('listitem');
    expect(first).toHaveAttribute('draggable', 'true');
    expect(first!.textContent).toMatch(/^startOnemetaOptions/);
    const names = Array.from(first!.querySelectorAll('button:not([role])'), (button) =>
      (button.getAttribute('aria-label') ?? button.textContent)!.trim(),
    );
    expect(names).toEqual(['Options', 'Move One']);
  });

  it('with a single item, there is nothing to move', () => {
    renderList({ items: [{ id: 'One' }] });
    expect(screen.getByRole('listitem')).toHaveAttribute('draggable', 'false');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('with two items, the menu does not repeat the same move', () => {
    renderList({ items: [{ id: 'One' }, { id: 'Two' }] });
    const menu = screen.getAllByRole('menu', { hidden: true })[0]!;
    expect(menu.textContent).toBe('Move upMove down');
  });

  it('accepts an empty list', () => {
    renderList({ items: [] });
    expect(screen.getByRole('list', { name: 'Tasks' })).toBeEmptyDOMElement();
  });

  it('forwards ref, className, attributes and events', () => {
    const list = createRef<HTMLUListElement>();
    const row = createRef<HTMLLIElement>();
    const onPointerDown = vi.fn();
    renderList({
      ref: list,
      className: 'mine',
      id: 'l',
      items: [{ id: 'One' }],
      renderItem: ({ id }) => (
        <SortableListRow ref={row} className="yours" id="r" onPointerDown={onPointerDown}>
          {id}
        </SortableListRow>
      ),
    });
    expect(list.current).toHaveClass('azio-list', 'mine');
    expect(list.current).toHaveAttribute('id', 'l');
    expect(row.current).toHaveClass('azio-list-row', 'yours');
    expect(row.current).toHaveAttribute('id', 'r');
    row.current!.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(onPointerDown).toHaveBeenCalledOnce();
  });

  it('a row outside the list says what is missing', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<SortableListRow>One</SortableListRow>)).toThrow(
      'SortableListRow must be inside a SortableList.',
    );
  });

  it('warns about a row that people cannot move', () => {
    const consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderList();
    expect(consoleWarn).not.toHaveBeenCalled();
    renderList({ renderItem: ({ id }) => <ListRow>{id}</ListRow> });
    expect(consoleWarn).toHaveBeenCalledOnce();
    expect(consoleWarn.mock.calls[0]![0]).toContain('has to return a SortableListRow');
  });

  it('has no accessibility violations', async () => {
    const { container } = renderList();
    expect(await axeViolations(container)).toEqual([]);
  });
});
