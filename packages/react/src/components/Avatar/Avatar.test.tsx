import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Avatar } from './Avatar.js';

describe('Avatar', () => {
  it.each([
    ['Ana Souza', 'AS'],
    ['ana maria de souza', 'AS'],
    ['Élida', 'É'],
    ['  Bruno   Lima ', 'BL'],
    ['(Ana) - Souza', 'AS'],
    ['Ana 😀', 'A'],
    ['E\u0301lida Prado', 'ÉP'],
    ['7 Mares', '7M'],
    ['--', ''],
    ['', ''],
  ])('the initials of "%s" are "%s"', (name, initials) => {
    const { container } = render(<Avatar name={name} />);
    expect(container.textContent).toBe(initials);
  });

  it('is an image with the name', async () => {
    const { container } = render(<Avatar name="Ana Souza" className="mine" />);
    expect(screen.getByRole('img', { name: 'Ana Souza' })).toHaveClass('azio-avatar', 'mine');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('goes back to the initials when the picture fails, and tries a new one', () => {
    const { container, rerender } = render(<Avatar name="Ana Souza" src="/a.jpg" />);
    fireEvent.error(container.querySelector('img')!);
    expect(container.querySelector('img')).toBeNull();
    rerender(<Avatar name="Ana Souza" src="/b.jpg" />);
    expect(container.querySelector('img')).toHaveAttribute('src', '/b.jpg');
  });

  it('without a name, the screen reader ignores it', async () => {
    const { container } = render(<Avatar name=" " />);
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.firstChild).not.toHaveAttribute('role');
    expect(await axeViolations(container)).toEqual([]);
  });
});
