import { render, screen, within } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { SortableListGroup } from './SortableListGroup.js';
import type { SortableListGroupLabels, SortableListGroupProps } from './SortableListGroup.js';
import { SortableListRow } from './SortableListRow.js';
import type { SortableListGroupList } from './moveItem.js';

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

const list = (title: string, ...items: string[]): SortableListGroupList => ({
  id: title.toLowerCase(),
  title,
  items: items.map((id) => ({ id })),
});

const setup = (
  lists: SortableListGroupList[],
  props?: Partial<SortableListGroupProps<SortableListGroupList>>,
) =>
  render(
    <SortableListGroup
      lists={lists}
      onChange={() => {}}
      getItemLabel={({ id }) => id}
      renderItem={({ id }) => <SortableListRow>{id}</SortableListRow>}
      renderList={({ title }, rows) => (
        <section>
          <h2>{title}</h2>
          {rows}
        </section>
      )}
      labels={labels}
      {...props}
    />,
  );

/** The menu of the row, in order; `—` is the separator. */
const menuOf = (id: string) => {
  const row = screen.getByText(id).closest('li')!;
  return Array.from(within(row).getByRole('menu', { hidden: true }).children, (child) =>
    child.matches('hr') ? '—' : child.textContent,
  );
};

describe('SortableListGroup', () => {
  it('each list goes where the page puts it, named after its title', () => {
    setup([list('Plan', 'One', 'Two'), list('Build', 'Three')]);
    const plan = screen.getByRole('list', { name: 'Plan' });
    expect(within(plan).getAllByRole('listitem')).toHaveLength(2);
    expect(plan.closest('section')).toContainElement(screen.getByRole('heading', { name: 'Plan' }));
    expect(screen.getByRole('list', { name: 'Build' })).toBeInTheDocument();
  });

  it('the menu leads to the other lists and then to the places of its own', () => {
    setup([list('Plan', 'One', 'Two', 'Three'), list('Build', 'Four', 'Five'), list('Ship')]);
    expect(menuOf('Two')).toEqual([
      'Move to Build',
      'Move to Ship',
      '—',
      'Move up',
      'Move down',
      'Move to the top',
      'Move to the bottom',
    ]);
    expect(menuOf('Four')).toEqual(['Move to Plan', 'Move to Ship', '—', 'Move up', 'Move down']);
  });

  it('the only item of a list can still go to another one', () => {
    setup([list('Plan', 'One'), list('Build')]);
    expect(screen.getByRole('listitem')).toHaveAttribute('draggable', 'true');
    expect(menuOf('One')).toEqual(['Move to Build']);
  });

  it('with a single list and a single item, there is nothing to move', () => {
    setup([list('Plan', 'One')]);
    expect(screen.getByRole('listitem')).toHaveAttribute('draggable', 'false');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('an empty list says so', () => {
    setup([list('Plan'), list('Build', 'One')]);
    expect(screen.queryByRole('list', { name: 'Plan' })).toBeNull();
    expect(
      within(screen.getByRole('heading', { name: 'Plan' }).closest('section')!).getByText(
        'Nothing here',
      ),
    ).toBeInTheDocument();
  });

  it('forwards ref, className, attributes and events', () => {
    const ref = createRef<HTMLDivElement>();
    const onDragOver = vi.fn();
    setup([list('Plan', 'One')], { ref, className: 'mine', id: 'g', onDragOver });
    expect(ref.current).toHaveClass('azio-sortable-list-group', 'mine');
    expect(ref.current).toHaveAttribute('id', 'g');
    screen.getByRole('listitem').dispatchEvent(new Event('dragover', { bubbles: true }));
    expect(onDragOver).toHaveBeenCalledOnce();
  });

  it('has no accessibility violations', async () => {
    const { container } = setup([list('Plan', 'One', 'Two'), list('Build')]);
    expect(await axeViolations(container)).toEqual([]);
  });
});
