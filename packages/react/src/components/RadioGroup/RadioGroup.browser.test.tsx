import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { server, userEvent } from 'vitest/browser';
import { Button } from '../Button/index.js';
import { Field } from '../Field/index.js';
import { Legend } from '../Fieldset/index.js';
import { Input } from '../Input/index.js';
import { Label } from '../Label/index.js';
import { Radio, RadioGroup } from './RadioGroup.js';
import type { RadioGroupVariant } from './RadioGroup.js';

// On macOS, Tab in Safari only stops at text fields; Option+Tab stops at every control.
const TAB = server.browser === 'webkit' ? '{Alt>}{Tab}{/Alt}' : '{Tab}';

describe('RadioGroup in the browser', () => {
  it('Tab enters at the checked option, the arrows change the selection and Tab leaves the group', async () => {
    render(
      <>
        <Input aria-label="Before" />
        <RadioGroup defaultValue="b">
          <Legend>Options</Legend>
          <Radio value="a" aria-label="A" />
          <Radio value="b" aria-label="B" />
          <Radio value="c" aria-label="C" />
        </RadioGroup>
        <Input aria-label="After" />
      </>,
    );
    const radio = (name: string) => screen.getByRole('radio', { name });

    screen.getByRole('textbox', { name: 'Before' }).focus();
    await userEvent.keyboard(TAB);
    expect(radio('B')).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    expect(radio('C')).toHaveFocus();
    expect(radio('C')).toBeChecked();

    await userEvent.keyboard(TAB);
    expect(screen.getByRole('textbox', { name: 'After' })).toHaveFocus();
  });

  it('required without a choice blocks the form submit', async () => {
    let submitted = false;
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submitted = true;
        }}
      >
        <RadioGroup required>
          <Legend>Options</Legend>
          <Radio value="a" aria-label="A" />
        </RadioGroup>
        <Button type="submit">Submit</Button>
      </form>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(submitted).toBe(false);
    await userEvent.click(screen.getByRole('radio'));
    await userEvent.click(screen.getByRole('button'));
    expect(submitted).toBe(true);
  });
});

describe.each<RadioGroupVariant>(['list', 'card', 'chip', 'segmented'])(
  'RadioGroup as %s',
  (variant) => {
    const Example = ({ disabled = false }) => (
      <div style={{ inlineSize: 320 }}>
        <RadioGroup variant={variant} defaultValue="List" aria-label="View" disabled={disabled}>
          {['List', 'Board', 'Timeline'].map((name) => (
            <Field key={name}>
              <Radio value={name} />
              <Label>{name}</Label>
            </Field>
          ))}
        </RadioGroup>
      </div>
    );
    const option = (name: string) => screen.getByText(name).closest<HTMLElement>('.azio-field')!;

    it.skipIf(variant === 'list')('picks an option from any point inside it', async () => {
      render(<Example />);
      const { width, height } = option('Board').getBoundingClientRect();
      await userEvent.click(option('Board'), {
        position: { x: width - 6, y: variant === 'chip' ? height / 2 : height - 6 },
      });
      expect(screen.getByRole('radio', { name: 'Board' })).toBeChecked();
      expect(getComputedStyle(option('Board')).boxShadow).not.toBe('none');
      expect(getComputedStyle(option('List')).boxShadow).toBe('none');
    });

    it('moves with the arrow keys and shows the focus', async () => {
      render(<Example />);
      await userEvent.keyboard(`${TAB}{ArrowRight}`);
      const radio = screen.getByRole('radio', { name: 'Board' });
      expect(radio).toBeChecked();
      expect(radio).toHaveFocus();
      const outlined = ['list', 'card'].includes(variant) ? radio : option('Board');
      expect(getComputedStyle(outlined).outlineStyle).toBe('solid');
    });

    it('does not show the focus after a click', async () => {
      render(<Example />);
      await userEvent.keyboard(`${TAB}{ArrowRight}`);
      await userEvent.click(variant === 'list' ? screen.getByText('Timeline') : option('Timeline'));
      const radio = screen.getByRole('radio', { name: 'Timeline' });
      expect(radio).toBeChecked();
      expect(getComputedStyle(radio).outlineStyle).toBe('none');
      expect(getComputedStyle(option('Timeline')).outlineStyle).toBe('none');
    });

    it('fits in 320 px', () => {
      const { container } = render(<Example />);
      const { right } = container.firstElementChild!.getBoundingClientRect();
      for (const name of ['List', 'Board', 'Timeline']) {
        expect(option(name).getBoundingClientRect().right).toBeLessThanOrEqual(right + 0.5);
        expect(option(name).scrollWidth).toBeLessThanOrEqual(option(name).clientWidth + 1);
      }
    });

    it('ignores clicks when disabled', async () => {
      render(<Example disabled />);
      await userEvent.click(option('Board'), { force: true });
      expect(screen.getByRole('radio', { name: 'Board' })).not.toBeChecked();
    });
  },
);
