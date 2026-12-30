import { render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Dialog } from '../Dialog/index.js';
import { Popover, PopoverContent, PopoverTrigger } from '../Popover/index.js';
import { Combobox } from './Combobox.js';
import type { ComboboxMultipleProps, ComboboxSingleProps } from './Combobox.js';

const cities = Array.from({ length: 40 }, (_, index) => ({
  value: `${index}`,
  label: `City ${index}`,
}));

const example = (props: Partial<ComboboxSingleProps> = {}) => (
  <Combobox
    aria-label="City"
    options={cities}
    emptyMessage="No city found."
    resultsMessage={(count) => `${count} cities`}
    {...props}
  />
);

const field = () => screen.getByRole<HTMLInputElement>('combobox');
const popup = () => document.querySelector<HTMLElement>('.azio-combobox__popup')!;
const list = () => screen.getByRole('listbox');
const isOpen = () => popup().matches(':popover-open');
/** Without the animation, which changes the measures. */
const settled = () =>
  Promise.all(
    popup()
      .getAnimations()
      .map((animation) => animation.finished),
  );

afterEach(async () => {
  await page.viewport(800, 500);
});

describe('Combobox in the browser', () => {
  it('opens under the field, as wide as it, and typing replaces the choice', async () => {
    render(<div style={{ inlineSize: 300 }}>{example({ defaultValue: '30' })}</div>);
    await userEvent.click(field());
    expect(isOpen()).toBe(true);
    await settled();
    const [input, box] = [field(), popup()].map((element) => element.getBoundingClientRect());
    expect(box!.width).toBeCloseTo(input!.width, 0);
    expect(box!.left).toBeCloseTo(input!.left, 0);
    expect(box!.top).toBeGreaterThan(input!.bottom);

    // The chosen one is already in view, although it is far down the list.
    const chosen = screen.getByRole('option', { selected: true }).getBoundingClientRect();
    expect(chosen.top).toBeGreaterThanOrEqual(box!.top);
    expect(chosen.bottom).toBeLessThanOrEqual(box!.bottom);

    await userEvent.keyboard('12');
    expect(field()).toHaveValue('12');
    expect(screen.getAllByRole('option')).toHaveLength(1);
  });

  it('the list scrolls with the keyboard, and the mouse on it does not take the focus', async () => {
    const onValueChange = vi.fn();
    render(example({ onValueChange }));
    field().focus();
    await userEvent.keyboard('{ArrowUp}');
    const last = screen.getByRole('option', { name: 'City 39' });
    await waitFor(() =>
      expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        popup().getBoundingClientRect().bottom,
      ),
    );
    expect(list().scrollTop).toBeGreaterThan(0);
    await userEvent.click(last);
    expect(onValueChange.mock.calls).toEqual([['39']]);
    expect(field()).toHaveFocus();
    await waitFor(() => expect(isOpen()).toBe(false));
  });

  it('the arrow button opens and closes, and a click outside closes', async () => {
    render(
      <>
        {example()}
        <p style={{ marginBlockStart: 400 }}>Outside</p>
      </>,
    );
    const toggle = document.querySelector('.azio-combobox__toggle')!;
    await userEvent.click(toggle);
    expect(isOpen()).toBe(true);
    expect(field()).toHaveFocus();
    await userEvent.click(toggle);
    expect(isOpen()).toBe(false);
    await userEvent.click(toggle);
    await userEvent.click(screen.getByText('Outside'));
    expect(isOpen()).toBe(false);
  });

  it('in a dialog, Escape closes the list first', async () => {
    const onClose = vi.fn();
    render(
      <Dialog open onClose={onClose} aria-label="Move">
        {example()}
      </Dialog>,
    );
    await userEvent.click(field());
    expect(isOpen()).toBe(true);
    // Above the dialog, and not cut by it.
    const { left, bottom } = popup().getBoundingClientRect();
    await settled();
    expect(popup()).toContainElement(
      document.elementFromPoint(left + 20, bottom - 10) as HTMLElement,
    );
    await userEvent.keyboard('{Escape}');
    expect(isOpen()).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  });

  it('in a popover, choosing an option does not close the popover', async () => {
    render(
      <Popover>
        <PopoverTrigger>Filters</PopoverTrigger>
        <PopoverContent data-testid="popover">{example()}</PopoverContent>
      </Popover>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
    const popover = screen.getByTestId('popover');
    await userEvent.click(field());
    await userEvent.click(screen.getByRole('option', { name: 'City 3' }));
    expect(field()).toHaveValue('City 3');
    expect(popover.matches(':popover-open')).toBe(true);
    await userEvent.click(field());
    await userEvent.keyboard('{Escape}');
    expect(isOpen()).toBe(false);
    expect(popover.matches(':popover-open')).toBe(true);
  });

  it.each([20, 130, 250])('on a low screen, never covers the field, at %i px', async (top) => {
    await page.viewport(400, 300);
    render(
      <div style={{ position: 'absolute', insetBlockStart: top, width: 200 }}>{example()}</div>,
    );
    await userEvent.click(field());
    await settled();
    const apart = () => {
      const [input, box] = [field(), popup()].map((element) => element.getBoundingClientRect());
      expect(box!.top).toBeGreaterThanOrEqual(0);
      expect(box!.bottom).toBeLessThanOrEqual(window.innerHeight);
      return Math.max(box!.top - input!.bottom, input!.top - box!.bottom);
    };
    expect(apart()).toBeCloseTo(4, 0);
    // Shorter, it stays next to the field.
    await userEvent.keyboard('39');
    await waitFor(() => expect(apart()).toBeCloseTo(4, 0));
  });

  it('while it closes, the results do not change', async () => {
    render(example());
    await userEvent.click(field());
    await userEvent.keyboard('39{Escape}');
    expect(isOpen()).toBe(false);
    expect(popup().querySelectorAll('[role="option"]')).toHaveLength(1);
  });
});

describe('Combobox with multiple in the browser', () => {
  const several = (props: Partial<ComboboxMultipleProps> = {}) => (
    <Combobox
      aria-label="Cities"
      options={cities}
      emptyMessage="No city found."
      resultsMessage={(count) => `${count} cities`}
      removeLabel={(label) => `Remove ${label}`}
      chosenMessage={(count) => `${count} chosen`}
      {...props}
      multiple
    />
  );
  const box = () => document.querySelector<HTMLElement>('.azio-combobox__box')!;
  const chips = () => screen.queryAllByRole('listitem');

  it.each(['sm', 'md', 'lg'] as const)('is as tall as the input with one row: %s', (size) => {
    render(
      <>
        {example({ size })}
        {several({ size })}
        {several({ size, defaultValue: ['1', '2'] })}
      </>,
    );
    const [input, empty, filled] = [
      ...document.querySelectorAll<HTMLElement>('.azio-text-control'),
    ].map((element) => element.getBoundingClientRect().height);
    expect(empty).toBeCloseTo(input!, 0);
    expect(filled).toBeCloseTo(input!, 0);
  });

  it('grows with the chosen ones, and the list stays next to it', async () => {
    render(<div style={{ inlineSize: 240 }}>{several()}</div>);
    await userEvent.click(field());
    await settled();
    const height = box().offsetHeight;
    for (const name of ['City 1', 'City 2', 'City 3', 'City 4'])
      await userEvent.click(screen.getByRole('option', { name }));
    expect(chips()).toHaveLength(4);
    expect(isOpen()).toBe(true);
    expect(field()).toHaveFocus();
    expect(box().offsetHeight).toBeGreaterThan(height + 20);
    await waitFor(() => {
      const [field, list] = [box(), popup()].map((element) => element.getBoundingClientRect());
      expect(list!.top - field!.bottom).toBeCloseTo(4, 0);
      expect(list!.width).toBeCloseTo(field!.width, 0);
    });
  });

  it('after choosing from a search, the chosen one is in view in the whole list', async () => {
    render(several());
    await userEvent.click(field());
    await userEvent.keyboard('39{Enter}');
    expect(screen.getAllByRole('option')).toHaveLength(40);
    await expect
      .poll(() => {
        const option = screen.getByRole('option', { name: 'City 39' }).getBoundingClientRect();
        const box = list().getBoundingClientRect();
        return option.top >= box.top - 1 && option.bottom <= box.bottom + 1;
      })
      .toBe(true);
  });

  it('at the limit, the reason stays in view under a long list', async () => {
    render(several({ max: 2, maxMessage: 'Up to 2.', defaultValue: ['1'] }));
    await userEvent.click(field());
    await userEvent.click(screen.getByRole('option', { name: 'City 2' }));
    await userEvent.click(screen.getByRole('option', { name: 'City 3' }), { force: true });
    expect(chips()).toHaveLength(2);
    const message = document.querySelector('.azio-combobox__message')!.getBoundingClientRect();
    expect(message.bottom).toBeLessThanOrEqual(popup().getBoundingClientRect().bottom);
    expect(message.top).toBeGreaterThanOrEqual(list().getBoundingClientRect().bottom - 1);
  });

  it('chooses all the results with the mouse, and the list goes back to the start', async () => {
    const onValueChange = vi.fn();
    render(several({ selectAllLabel: (count) => `All ${count}`, onValueChange }));
    await userEvent.click(field());
    await userEvent.keyboard('City 1');
    await userEvent.click(screen.getByRole('option', { name: 'All 13' }));
    expect(onValueChange.mock.calls[0]![0]).toHaveLength(13);
    expect(field()).toHaveFocus();
    expect(isOpen()).toBe(true);
    expect(screen.getAllByRole('option')).toHaveLength(41);
  });

  it('creates and opens a dialog, which takes the focus and closes the list', async () => {
    function Creates() {
      const [name, setName] = useState<string>();
      return (
        <>
          {example({
            value: '',
            createLabel: (text) => `Create ${text}`,
            onCreate: setName,
          })}
          <Dialog open={name !== undefined} aria-label="New city">
            <input aria-label="Name" defaultValue={name} />
          </Dialog>
        </>
      );
    }
    render(<Creates />);
    await userEvent.click(field());
    await userEvent.keyboard('Natal');
    await userEvent.click(screen.getByRole('option', { name: 'Create Natal' }));
    const input = await screen.findByRole('textbox', { name: 'Name' });
    expect(input).toHaveValue('Natal');
    expect(input).toHaveFocus();
    expect(isOpen()).toBe(false);
  });

  it('removing one with the mouse does not close the list nor take the focus', async () => {
    render(several({ defaultValue: ['1', '2'] }));
    await userEvent.click(field());
    await userEvent.click(screen.getByRole('button', { name: 'Remove City 1' }));
    expect(chips()).toHaveLength(1);
    expect(isOpen()).toBe(true);
    expect(field()).toHaveFocus();
  });

  it('a very long name does not go beyond the field', () => {
    const long = 'A very long name of a city that nobody would type to the end';
    render(
      <div style={{ inlineSize: 200 }}>
        {several({ options: [{ value: 'a', label: long }], defaultValue: ['a'] })}
      </div>,
    );
    const chip = chips()[0]!;
    // The layout, without the scale of the entrance.
    expect(chip.offsetLeft + chip.offsetWidth).toBeLessThan(box().offsetLeft + box().offsetWidth);
    const button = screen.getByRole('button', { name: `Remove ${long}` });
    expect(button.offsetWidth).toBeGreaterThanOrEqual(24);
  });
});
