import { render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { pressTab } from '../../../test/keyboard.js';
import { animationsSettled } from '../../../test/motion.js';
import { Dialog, DialogTitle } from '../Dialog/index.js';
import { ColorPicker } from './ColorPicker.js';
import type { ColorPickerProps } from './ColorPicker.js';

const Color = (props: Partial<ColorPickerProps>) => (
  <ColorPicker
    aria-label="Color"
    openLabel="Choose a color"
    saturationLabel="Saturation"
    brightnessLabel="Brightness"
    hueLabel="Hue"
    swatchesLabel="Ready-made colors"
    swatches={[
      { value: '#0090FF', label: 'Blue' },
      { value: '#a651f0', label: 'Purple' },
    ]}
    {...props}
  />
);

const field = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Color' });
const opener = () => screen.getByRole('button', { name: 'Choose a color' });
const panel = () => document.querySelector<HTMLElement>('.azio-color-picker__panel')!;
const area = () => document.querySelector<HTMLElement>('.azio-color-panel__area')!;
const slider = (name: string) => screen.getByRole<HTMLInputElement>('slider', { name });
const open = async () => {
  await userEvent.click(opener());
  await waitFor(() => expect(slider('Saturation')).toHaveFocus());
  await animationsSettled();
};
/** From 0 to 1, from the left and from the top. */
const at = (x: number, y: number) => {
  const { width, height } = area().getBoundingClientRect();
  return { x: x * width, y: y * height };
};

describe('ColorPicker in the browser', () => {
  it('works from start to end with the keyboard', async () => {
    const onValueChange = vi.fn();
    render(
      <>
        <button>Before</button>
        <Color defaultValue="#ff0000" onValueChange={onValueChange} />
      </>,
    );
    screen.getByText('Before').focus();
    await pressTab();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(slider('Saturation')).toHaveFocus());

    await userEvent.keyboard('{ArrowLeft}');
    expect(slider('Saturation')).toHaveValue('99');
    expect(field()).toHaveValue('#ff0303');
    // The other axis gets the focus, for its value to be read.
    await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}');
    expect(slider('Brightness')).toHaveFocus();
    expect(slider('Brightness')).toHaveValue('90');
    expect(slider('Brightness')).toHaveAttribute('aria-valuetext', '90%');
    // One stop for the two axes.
    await pressTab();
    expect(slider('Hue')).toHaveFocus();
    await userEvent.keyboard('{End}{ArrowLeft}');
    expect(slider('Hue')).toHaveAttribute('aria-valuetext', '359°');

    await pressTab();
    expect(screen.getByRole('radio', { name: 'Blue' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Purple' })).toBeChecked();
    expect(onValueChange).toHaveBeenLastCalledWith('#a651f0');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(opener()).toHaveFocus());
    expect(panel().matches(':popover-open')).toBe(false);
    expect(field()).toHaveValue('#a651f0');
  });

  it('chooses by pressing and dragging, also outside the area', async () => {
    const onValueChange = vi.fn();
    render(<Color defaultValue="#ff0000" onValueChange={onValueChange} />);
    await open();
    await userEvent.click(area(), { position: at(0.5, 0.5) });
    expect(Number(slider('Saturation').value)).toBeCloseTo(50, -1);
    expect(Number(slider('Brightness').value)).toBeCloseTo(50, -1);
    onValueChange.mockClear();
    await userEvent.dragAndDrop(area(), field(), {
      sourcePosition: at(0.5, 0.5),
      targetPosition: { x: 2, y: 2 },
    });
    // The field is above: all the brightness.
    expect(slider('Brightness')).toHaveValue('100');
    expect(onValueChange).toHaveBeenCalled();
    expect(panel().matches(':popover-open')).toBe(true);
    // The arrows go on from there.
    expect(area().contains(document.activeElement)).toBe(true);
    onValueChange.mockClear();
    await userEvent.hover(area());
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('keeps the hue while going through a gray and black', async () => {
    function Example() {
      const [color, setColor] = useState<string | null>('#0000ff');
      return (
        <Color
          value={color}
          onValueChange={setColor}
          swatches={[{ value: '#ffffff', label: 'White' }]}
        />
      );
    }
    render(<Example />);
    await open();
    await userEvent.keyboard('{Home}');
    expect(field()).toHaveValue('#ffffff');
    expect(slider('Hue')).toHaveValue('240');
    await userEvent.keyboard('{End}');
    expect(field()).toHaveValue('#0000ff');
    // Also when the gray does not come from the area.
    await userEvent.click(screen.getByRole('radio', { name: 'White' }));
    expect(slider('Saturation')).toHaveValue('0');
    expect(slider('Hue')).toHaveValue('240');
    slider('Saturation').focus();
    // In a gray, the hue moves without changing the color.
    await userEvent.keyboard('{Home}');
    slider('Hue').focus();
    await userEvent.keyboard('{Home}');
    expect(field()).toHaveValue('#ffffff');
    slider('Saturation').focus();
    await userEvent.keyboard('{End}');
    expect(field()).toHaveValue('#ff0000');
  });

  it('follows the text, and starts strong without a color', async () => {
    const onValueChange = vi.fn();
    render(<Color onValueChange={onValueChange} />);
    await open();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('radio', { checked: true })).toBeNull();
    slider('Hue').focus();
    await userEvent.keyboard('{PageUp}');
    expect(onValueChange).toHaveBeenCalledOnce();
    expect(slider('Saturation')).toHaveValue('100');
    await userEvent.fill(field(), '#0090ff');
    await userEvent.click(opener());
    await waitFor(() => expect(screen.getByRole('radio', { name: 'Blue' })).toBeChecked());
    expect(slider('Hue')).toHaveValue('206');
  });

  it('only sends its value, whatever is in the panel', async () => {
    render(
      <form aria-label="Form">
        <Color name="color" defaultValue="#ff0000" />
      </form>,
    );
    await open();
    await userEvent.click(screen.getByRole('radio', { name: 'Blue' }));
    const form = screen.getByRole<HTMLFormElement>('form');
    expect(Array.from(new FormData(form))).toEqual([['color', '#0090ff']]);
    form.reset();
    await waitFor(() => expect(field()).toHaveValue('#ff0000'));
    expect(slider('Hue')).toHaveValue('0');
  });

  it('Esc closes only the panel when it is in a Dialog', async () => {
    const onClose = vi.fn();
    render(
      <Dialog open onClose={onClose}>
        <DialogTitle>Edit</DialogTitle>
        <Color />
      </Dialog>,
    );
    await open();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(panel().matches(':popover-open')).toBe(false));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('is the same from right to left: the arrows and the pointer go to where the color is', async () => {
    render(
      <div dir="rtl">
        <Color defaultValue="#800000" />
      </div>,
    );
    await open();
    await userEvent.click(area(), { position: at(0.2, 0.5) });
    expect(Number(slider('Saturation').value)).toBeCloseTo(20, -1);
    const before = Number(slider('Saturation').value);
    await userEvent.keyboard('{ArrowRight}');
    expect(slider('Saturation')).toHaveValue(String(before + 1));
    slider('Hue').focus();
    await userEvent.keyboard('{Home}{ArrowRight}');
    expect(slider('Hue')).toHaveValue('1');
  });

  it('opens whole, under the field, with eight colors on a line', async () => {
    render(
      <div style={{ inlineSize: 200 }}>
        <Color
          swatches={Array.from({ length: 9 }, (_, index) => ({
            value: `#00000${index}`,
            label: String(index),
          }))}
        />
      </div>,
    );
    await open();
    const box = panel().getBoundingClientRect();
    expect(box.top).toBeGreaterThanOrEqual(field().getBoundingClientRect().bottom);
    expect(box.right).toBeLessThanOrEqual(window.innerWidth);
    expect(panel().scrollHeight).toBe(panel().clientHeight);
    const tops = screen.getAllByRole('radio').map((radio) => radio.getBoundingClientRect().top);
    expect(tops.filter((top) => top === tops[0])).toHaveLength(8);
  });
});
