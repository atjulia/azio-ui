import { render, screen, within } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Carousel } from './Carousel.js';

describe('Carousel', () => {
  it('is a named region with one list item per child', () => {
    render(
      <Carousel title="Templates" level={3} previousLabel="Previous" nextLabel="Next">
        <p>One</p>
        {false}
        <p>Two</p>
      </Carousel>,
    );
    const region = screen.getByRole('region', { name: 'Templates' });
    expect(within(region).getByRole('heading', { level: 3 })).toBeInTheDocument();
    expect(within(region).getAllByRole('listitem')).toHaveLength(2);
  });

  it('forwards ref, className and attributes', () => {
    const ref = createRef<HTMLElement>();
    render(
      <Carousel ref={ref} className="mine" id="c" title="A" previousLabel="P" nextLabel="N">
        <p>One</p>
      </Carousel>,
    );
    expect(ref.current).toHaveClass('azio-carousel', 'mine');
    expect(ref.current).toHaveAttribute('id', 'c');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <Carousel title="A" previousLabel="P" nextLabel="N">
        <p>One</p>
      </Carousel>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
