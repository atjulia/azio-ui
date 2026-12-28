import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { axeViolations } from '../../../test/axe.js';
import { animationsSettled } from '../../../test/motion.js';
import { Button } from '../Button/index.js';
import { Input } from '../Input/index.js';
import { Select } from './Select.js';

describe('Select in the browser', () => {
  it.each(['sm', 'md', 'lg'] as const)(
    'size %s: same height as the Input and the Button',
    (size) => {
      render(
        <div style={{ display: 'flex' }}>
          <Select aria-label="State" size={size}>
            <option>Santa Catarina</option>
          </Select>
          <Input aria-label="City" size={size} />
          <Button size={size}>Search</Button>
        </div>,
      );
      const heights = ['combobox', 'textbox', 'button'].map(
        (role) => screen.getByRole(role).getBoundingClientRect().height,
      );
      expect(new Set(heights).size).toBe(1);
    },
  );

  it('a long option does not overflow the available width', () => {
    render(
      <div style={{ inlineSize: 200 }}>
        <Select aria-label="Option">
          <option>{'A very long text '.repeat(20)}</option>
        </Select>
      </div>,
    );
    expect(screen.getByRole('combobox').getBoundingClientRect().width).toBe(200);
  });

  it.each(['ltr', 'rtl'])('the room for the arrow is at the end of the line in %s', (dir) => {
    render(
      <div dir={dir}>
        <Select aria-label="Option">
          <option>One</option>
        </Select>
      </div>,
    );
    const { paddingLeft, paddingRight } = getComputedStyle(screen.getByRole('combobox'));
    const [start, end] = dir === 'ltr' ? [paddingLeft, paddingRight] : [paddingRight, paddingLeft];
    expect(parseFloat(end)).toBeGreaterThan(parseFloat(start));
  });

  it('the placeholder has the secondary text color until there is a choice', () => {
    render(
      <Select aria-label="State" placeholder="Select one">
        <option value="sc">Santa Catarina</option>
      </Select>,
    );
    const select = screen.getByRole<HTMLSelectElement>('combobox');
    const color = () => {
      for (const animation of select.getAnimations()) animation.finish();
      return getComputedStyle(select).color;
    };
    const provisional = color();
    select.value = 'sc';
    expect(color()).not.toBe(provisional);
  });
});

// Firefox still opens the system list, which the test cannot reach.
describe.runIf(CSS.supports('appearance', 'base-select'))('Styled list of the Select', () => {
  const Example = ({ onChange }: { onChange?: () => void }) => (
    <Select aria-label="State" placeholder="Select one" required onChange={onChange}>
      <optgroup label="South">
        <option value="pr">Paraná</option>
        <option value="rs" disabled>
          Rio Grande do Sul
        </option>
        <option value="sc">Santa Catarina</option>
      </optgroup>
    </Select>
  );

  it('opens on click, with the width of the field, and the choice reaches the form', async () => {
    const onChange = vi.fn();
    render(<Example onChange={onChange} />);
    const select = screen.getByRole<HTMLSelectElement>('combobox');
    await userEvent.click(select);
    expect(select.matches(':open')).toBe(true);
    await animationsSettled();

    const option = screen.getByText('Santa Catarina');
    const [field, box] = [select, option].map((element) => element.getBoundingClientRect());
    expect(box!.top).toBeGreaterThanOrEqual(field!.bottom);
    expect(field!.width - box!.width).toBeLessThan(20);

    await userEvent.click(option);
    expect(select).toHaveValue('sc');
    expect(select.matches(':open')).toBe(false);
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('in a required field, the placeholder does not appear in the list', async () => {
    render(<Example />);
    await userEvent.click(screen.getByRole('combobox'));
    const provisional = screen.getByText('Select one', { selector: 'option' });
    expect(provisional.getBoundingClientRect().height).toBe(0);
  });

  it('with the keyboard, the arrows skip the unavailable option, and Enter chooses', async () => {
    render(<Example />);
    const select = screen.getByRole<HTMLSelectElement>('combobox');
    await userEvent.click(select);
    screen.getByText('Paraná').focus();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(select).toHaveValue('sc');
    expect(select.matches(':open')).toBe(false);
  });

  it.each(['light', 'dark'])('open in the %s theme, passes axe', async (theme) => {
    document.documentElement.dataset['theme'] = theme;
    const { container } = render(
      <main style={{ background: 'var(--azio-color-bg-canvas)' }}>
        <Example />
      </main>,
    );
    await userEvent.click(screen.getByRole('combobox'));
    expect(await axeViolations(container)).toEqual([]);
  });
});
