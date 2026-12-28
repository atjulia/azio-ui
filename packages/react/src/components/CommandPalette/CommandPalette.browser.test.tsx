import { render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { animationsSettled } from '../../../test/motion.js';
import { Button } from '../Button/index.js';
import { CommandPalette } from './CommandPalette.js';

const items = Array.from({ length: 40 }, (_, index) => ({
  id: String(index),
  label: `Page ${index}`,
  onSelect: () => {},
}));

function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Search</Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        groups={[{ id: 'pages', label: 'Pages', items }]}
        label="Search pages"
        emptyMessage="Nothing found."
        resultsMessage={(count) => `${count} results`}
      />
    </>
  );
}

const button = () => screen.getByRole('button', { name: 'Search', hidden: true });
const field = () => screen.getByRole('combobox', { name: 'Search pages' });

async function open() {
  button().focus();
  await userEvent.keyboard('{Control>}k{/Control}');
  await waitFor(() => expect(field()).toHaveFocus());
  await animationsSettled();
}

describe('CommandPalette in the browser', () => {
  it('opens with the keys and the focus on the field; Esc closes and gives it back', async () => {
    render(<Example />);
    await open();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(button()).toHaveFocus());
  });

  it('the active option is always in sight, under a field that does not move', async () => {
    render(<Example />);
    await open();
    const top = field().getBoundingClientRect().top;
    await userEvent.keyboard('{ArrowUp}');
    const list = screen.getByRole('listbox').getBoundingClientRect();
    const last = screen.getByRole('option', { name: 'Page 39' }).getBoundingClientRect();
    expect(last.bottom).toBeLessThanOrEqual(list.bottom + 1);
    expect(last.top).toBeGreaterThanOrEqual(list.top);
    expect(list.bottom).toBeLessThanOrEqual(window.innerHeight);
    await userEvent.keyboard('zzz');
    expect(screen.queryByRole('option')).toBeNull();
    expect(field().getBoundingClientRect().top).toBe(top);
  });

  it('choosing with the mouse gives the focus back to where it was', async () => {
    render(<Example />);
    await open();
    await userEvent.click(screen.getByRole('option', { name: 'Page 1' }));
    await waitFor(() => expect(button()).toHaveFocus());
  });
});
