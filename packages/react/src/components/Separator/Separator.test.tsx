import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Separator } from './Separator.js';

describe('Separator', () => {
  it('is a separator with its orientation', async () => {
    const { container } = render(
      <>
        <Separator />
        <Separator orientation="vertical" />
      </>,
    );
    const [horizontal, vertical] = screen.getAllByRole('separator');
    expect(horizontal).toHaveAttribute('aria-orientation', 'horizontal');
    expect(vertical).toHaveAttribute('aria-orientation', 'vertical');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('decorative, the screen reader skips it', async () => {
    const { container } = render(<Separator decorative />);
    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
    expect(container.firstElementChild).not.toHaveAttribute('aria-orientation');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('with text, the text is read', () => {
    const { container } = render(<Separator>or</Separator>);
    // The content of a `separator` is hidden from screen readers.
    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
    expect(container.firstElementChild).not.toHaveAttribute('role');
    expect(screen.getByText('or')).toBeInTheDocument();
  });

  it('passes on ref, className and attributes', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Separator ref={ref} className="mine" id="line" />);
    expect(ref.current).toHaveClass('azio-separator', 'mine');
    expect(ref.current).toHaveAttribute('id', 'line');
  });
});
