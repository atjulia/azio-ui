import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Button } from './Button.js';
import type { ButtonVariant } from './Button.js';

describe('Button', () => {
  it('renders a button with an accessible name taken from its content', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
  });

  it('uses type="button" by default, avoiding accidental form submission', () => {
    const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
    render(
      <form onSubmit={(event) => onSubmit(event.nativeEvent as SubmitEvent)}>
        <Button>Action</Button>
      </form>,
    );

    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('type', 'button');
    button.click();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('accepts an explicit type="submit"', () => {
    render(<Button type="submit">Send</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });

  it('exposes variant and size as data attributes, defaulting to primary/md', () => {
    const { rerender } = render(<Button>Default</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('data-variant', 'primary');
    expect(button).toHaveAttribute('data-size', 'md');

    rerender(
      <Button variant="ghost" size="sm">
        Ghost
      </Button>,
    );
    expect(button).toHaveAttribute('data-variant', 'ghost');
    expect(button).toHaveAttribute('data-size', 'sm');
  });

  it('does not let arbitrary props override the variant', () => {
    render(<Button {...{ 'data-variant': 'hack' }}>Button</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-variant', 'primary');
  });

  it('combines the consumer className with the base class', () => {
    render(<Button className="custom">Button</Button>);
    expect(screen.getByRole('button')).toHaveClass('azio-button', 'custom');
  });

  it('forwards the ref to the <button> element (ref as a prop, React 19)', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Button</Button>);
    expect(ref.current).toBe(screen.getByRole('button'));
  });

  it('fires onClick on click, Enter and Space', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Button</Button>);

    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');

    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('when disabled, does not fire onClick and leaves the tab order', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Button
      </Button>,
    );

    const button = screen.getByRole('button');
    await user.click(button);
    await user.tab();

    expect(onClick).not.toHaveBeenCalled();
    expect(button).toBeDisabled();
    expect(button).not.toHaveFocus();
  });

  it('when loading, ignores clicks without losing focus or its name', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onParentClick = vi.fn();
    const example = (loading: boolean) => (
      // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
      <div onClick={onParentClick}>
        <Button loading={loading} onClick={onClick}>
          Save
        </Button>
      </div>
    );
    const { rerender } = render(example(false));
    const button = screen.getByRole('button', { name: 'Save' });
    button.focus();

    rerender(example(true));
    await user.click(button);
    await user.keyboard('{Enter}');
    expect(onClick).not.toHaveBeenCalled();
    expect(onParentClick).not.toHaveBeenCalled();
    expect(button).toHaveFocus();
    expect(button).toHaveAccessibleName('Save');
    expect(button).toHaveAttribute('aria-disabled', 'true');

    rerender(example(false));
    await user.click(button);
    expect(onClick).toHaveBeenCalledOnce();
    expect(button).not.toHaveAttribute('aria-disabled');
  });

  it('when loading, has no accessibility violations', async () => {
    const { container } = render(<Button loading>Save</Button>);
    expect(await axeViolations(container)).toEqual([]);
  });

  it.each<ButtonVariant>(['primary', 'secondary', 'ghost', 'danger'])(
    'the %s variant has no accessibility violations',
    async (variant) => {
      const { container } = render(<Button variant={variant}>Button</Button>);
      expect(await axeViolations(container)).toEqual([]);
    },
  );

  it('an icon-only button needs aria-label to have an accessible name', async () => {
    const { container } = render(
      <Button aria-label="Close">
        <svg aria-hidden="true" viewBox="0 0 16 16" />
      </Button>,
    );
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
});
