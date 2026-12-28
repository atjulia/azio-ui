import { act, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { installPopoverStub } from '../../../test/popover.js';
import { Tooltip } from './Tooltip.js';

/** The waits of Tooltip, with a simulated `popover`. The rest is in `Tooltip.browser.test.tsx`. */
const { isOpen } = installPopoverStub();
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

// A single clock: Tooltip remembers when the last one closed, and the clock cannot go back in time.
beforeAll(() => void vi.useFakeTimers());
afterAll(() => void vi.useRealTimers());
// Goes past the time when a tooltip opens without waiting because of the previous one.
beforeEach(() => wait(1000));

const button = (name = 'Save') => screen.getByText(name);
const tip = (text = 'Tip') => screen.getByText(text);
const setup = (own: React.ComponentProps<'button'> = {}) =>
  render(
    <Tooltip content="Tip">
      <button {...own}>Save</button>
    </Tooltip>,
  );

describe('Tooltip, interaction', () => {
  it('opens after 150 ms under the pointer', () => {
    setup();
    fireEvent.pointerEnter(button());
    wait(149);
    expect(isOpen(tip())).toBe(false);
    wait(1);
    expect(isOpen(tip())).toBe(true);
  });

  it('does not open if the pointer only passes by, or on touch', () => {
    setup();
    fireEvent.pointerEnter(button());
    wait(100);
    fireEvent.pointerLeave(button());
    wait(1000);
    expect(isOpen(tip())).toBe(false);

    fireEvent.pointerEnter(button(), { pointerType: 'touch' });
    wait(1000);
    expect(isOpen(tip())).toBe(false);
  });

  it('stays open while the pointer is on it and closes when it leaves', () => {
    setup();
    fireEvent.pointerEnter(button());
    wait(150);
    fireEvent.pointerLeave(button());
    wait(100);
    fireEvent.pointerEnter(tip());
    wait(1000);
    expect(isOpen(tip())).toBe(true);
    fireEvent.pointerLeave(tip());
    wait(150);
    expect(isOpen(tip())).toBe(false);
  });

  it('opens right away on focus and closes on losing it', () => {
    setup();
    act(() => button().focus());
    expect(isOpen(tip())).toBe(true);
    act(() => button().blur());
    expect(isOpen(tip())).toBe(false);
  });

  it('Esc closes and is consumed; the other keys go through', () => {
    setup();
    act(() => button().focus());
    expect(fireEvent.keyDown(button(), { key: 'a' })).toBe(true);
    expect(isOpen(tip())).toBe(true);
    expect(fireEvent.keyDown(button(), { key: 'Escape' })).toBe(false);
    expect(isOpen(tip())).toBe(false);
    expect(fireEvent.keyDown(button(), { key: 'Escape' })).toBe(true);
  });

  it('right after one, the neighbor opens without waiting, and only one stays open', () => {
    render(
      <>
        <Tooltip content="Tip A">
          <button>A</button>
        </Tooltip>
        <Tooltip content="Tip B">
          <button>B</button>
        </Tooltip>
      </>,
    );
    fireEvent.pointerEnter(button('A'));
    wait(150);
    fireEvent.pointerEnter(button('B'));
    expect(isOpen(tip('Tip A'))).toBe(false);
    expect(isOpen(tip('Tip B'))).toBe(true);
  });

  it('keeps the events the element already had, and a click closes', () => {
    const own = {
      onPointerEnter: vi.fn(),
      onPointerLeave: vi.fn(),
      onPointerDown: vi.fn(),
      onClick: vi.fn(),
      onFocus: vi.fn(),
      onBlur: vi.fn(),
    };
    setup(own);
    act(() => button().focus());
    fireEvent.pointerEnter(button());
    fireEvent.pointerDown(button());
    expect(isOpen(tip())).toBe(false);
    fireEvent.click(button());
    fireEvent.pointerLeave(button());
    act(() => button().blur());
    for (const handler of Object.values(own)) expect(handler).toHaveBeenCalledOnce();
  });

  it('unmounted during the wait, does not try to open', () => {
    const { unmount } = setup();
    fireEvent.pointerEnter(button());
    const element = tip();
    unmount();
    wait(1000);
    expect(isOpen(element)).toBe(false);
  });

  it('passes on ref, className and events of the tooltip itself', () => {
    const ref = createRef<HTMLSpanElement>();
    const onPointerEnter = vi.fn();
    const onPointerLeave = vi.fn();
    render(
      <Tooltip
        ref={ref}
        content="Tip"
        side="end"
        className="custom"
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
      >
        <button>Save</button>
      </Tooltip>,
    );
    fireEvent.pointerEnter(tip());
    fireEvent.pointerLeave(tip());
    expect(ref.current).toBe(tip());
    expect(tip()).toHaveClass('azio-tooltip', 'custom');
    expect(tip()).toHaveAttribute('data-side', 'end');
    expect(onPointerEnter).toHaveBeenCalledOnce();
    expect(onPointerLeave).toHaveBeenCalledOnce();
  });
});
