import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Field, FieldDescription } from '../Field/index.js';
import { Label } from '../Label/index.js';
import { ColorPicker } from './ColorPicker.js';
import type { ColorPickerProps } from './ColorPicker.js';

const labels = {
  openLabel: 'Choose a color',
  saturationLabel: 'Saturation',
  brightnessLabel: 'Brightness',
  hueLabel: 'Hue',
};
const Color = (props: Partial<ColorPickerProps>) => (
  <ColorPicker aria-label="Color" {...labels} {...props} />
);
const input = () => screen.getByRole<HTMLInputElement>('textbox');
const sent = (container: HTMLElement) =>
  container.querySelector<HTMLInputElement>('input[type="hidden"]')!.value;

describe('ColorPicker', () => {
  it('takes what is typed, and writes it in the same way on leaving the field', async () => {
    const onValueChange = vi.fn();
    const { container } = render(<Color name="color" onValueChange={onValueChange} />);
    await userEvent.type(input(), 'FA0');
    expect(onValueChange.mock.calls).toEqual([[null], ['#ffaa00']]);
    expect(input()).toHaveValue('FA0');
    // Enter sends the form from inside the field.
    expect(sent(container)).toBe('#ffaa00');
    await userEvent.tab();
    expect(input()).toHaveValue('#ffaa00');
    await userEvent.clear(input());
    expect(onValueChange).toHaveBeenLastCalledWith('');
    expect(sent(container)).toBe('');
  });

  it('keeps what is not a color, and refuses it', async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <Color name="color" defaultValue="#a651f0" onValueChange={onValueChange} />,
    );
    await userEvent.type(input(), '{Backspace}');
    await userEvent.tab();
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(null);
    expect(input()).toHaveValue('#a651f');
    expect(input()).toBeInvalid();
    expect(sent(container)).toBe('#a651f');
    await userEvent.type(input(), '1');
    expect(input()).toBeValid();
    expect(onValueChange).toHaveBeenLastCalledWith('#a651f1');
  });

  it('takes a pasted color with spaces around it', async () => {
    render(<Color />);
    await userEvent.click(input());
    await userEvent.paste('  #A651F0 ');
    expect(input()).toHaveValue('#A651F0');
    expect(input()).toBeValid();
  });

  it.each<[string, (value: string | null) => string | null]>([
    ['as it comes', (value) => value],
    ["with '' in place of null", (value) => value ?? ''],
    ['with the last color in place of null', (value) => value ?? '#a651f0'],
  ])('controlled %s, can be typed over', async (_, keep) => {
    function Example() {
      const [value, setValue] = useState<string | null>('#a651f0');
      return (
        <>
          <Color value={value} onValueChange={(next) => setValue(keep(next))} />
          <button onClick={() => setValue('#FFF')}>White</button>
        </>
      );
    }
    render(<Example />);
    await userEvent.type(input(), '{Backspace}{Backspace}1');
    expect(input()).toHaveValue('#a6511');
    await userEvent.type(input(), '2');
    await userEvent.tab();
    expect(input()).toHaveValue('#a65112');
    await userEvent.click(screen.getByText('White'));
    expect(input()).toHaveValue('#ffffff');
  });

  it('is a named field, and the ref is the input', async () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = render(
      <Field required>
        <Label>Color</Label>
        <ColorPicker {...labels} ref={ref} className="mine" style={{ inlineSize: 100 }} />
        <FieldDescription>Of the project.</FieldDescription>
      </Field>,
    );
    expect(ref.current).toBe(input());
    expect(input()).toHaveAccessibleName(/Color/);
    expect(input()).toHaveAccessibleDescription('Of the project.');
    expect(input()).toBeRequired();
    expect(container.querySelector('.mine')).toHaveStyle({ inlineSize: '100px' });
    expect(screen.getByRole('button', { name: 'Choose a color' })).toBeEnabled();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('disabled does not open; readOnly has no button, and still sends the color', () => {
    const { container, rerender } = render(<Color name="color" defaultValue="#a651f0" disabled />);
    expect(screen.getByRole('button')).toBeDisabled();
    expect(container.querySelector('input[type="hidden"]')).toBeDisabled();
    rerender(<Color name="color" defaultValue="#a651f0" readOnly />);
    expect(screen.queryByRole('button')).toBeNull();
    // The panel, which is there but closed, does not take its name from a button that is not.
    const panel = container.querySelector('[popover]');
    expect(panel).toHaveAttribute('aria-label', 'Choose a color');
    expect(panel).not.toHaveAttribute('aria-labelledby');
    expect(input()).toHaveAttribute('readonly');
    expect(sent(container)).toBe('#a651f0');
  });
});
