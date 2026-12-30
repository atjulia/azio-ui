import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Carousel } from './Carousel.js';

function setup(count: number, dir: 'ltr' | 'rtl' = 'ltr') {
  render(
    <div dir={dir} style={{ inlineSize: 380 }}>
      <Carousel title="Templates" previousLabel="Previous" nextLabel="Next">
        {Array.from({ length: count }, (_, index) => (
          <button key={index}>Item {index}</button>
        ))}
      </Carousel>
    </div>,
  );
}

const scroller = () => screen.getByRole('group', { name: 'Templates' });
const button = (name: string) => screen.getByRole('button', { name });

describe('Carousel in the browser', () => {
  it.each(['ltr', 'rtl'] as const)('%s: the buttons scroll and stop at the ends', async (dir) => {
    setup(4, dir);
    await waitFor(() => expect(button('Previous')).toHaveAttribute('aria-disabled', 'true'));
    expect(button('Next')).not.toHaveAttribute('aria-disabled');
    // The cut item fades out, on the side where there is more.
    const fade = () => getComputedStyle(scroller()).maskImage;
    expect(fade()).toContain(dir === 'rtl' ? 'to left' : 'to right');
    expect(fade()).toMatch(/^linear-gradient\(to \w+, (black|rgb\(0, 0, 0\))/);

    await userEvent.click(button('Next'));
    await waitFor(() => expect(button('Previous')).not.toHaveAttribute('aria-disabled'));
    expect(Math.sign(scroller().scrollLeft)).toBe(dir === 'rtl' ? -1 : 1);

    scroller().scrollTo({ left: dir === 'rtl' ? -9999 : 9999, behavior: 'instant' });
    await waitFor(() => expect(button('Next')).toHaveAttribute('aria-disabled', 'true'));
    expect(fade()).toContain(dir === 'rtl' ? 'to right' : 'to left');
    // The button keeps the focus at the end.
    button('Next').focus();
    await userEvent.keyboard('{Enter}');
    expect(button('Next')).toHaveFocus();
  });

  it.each(['ltr', 'rtl'] as const)('%s: the arrows point outwards', async (dir) => {
    setup(4, dir);
    await waitFor(() => expect(button('Next')).toBeInTheDocument());
    // Each drawing has two arrows, and only the half at the start of the text shows.
    for (const name of ['Previous', 'Next']) {
      const arrow = button(name).querySelector('.azio-arrow')!;
      const side = dir === 'rtl' ? 'right' : 'left';
      const [box, drawing] = [arrow, arrow.firstElementChild!].map((element) =>
        element.getBoundingClientRect(),
      );
      expect(drawing![side]).toBeCloseTo(box![side], 0);
      expect(drawing!.width).toBeCloseTo(box!.width * 2, 0);
    }
  });

  it('without anything to scroll, has no buttons or fade', () => {
    setup(1);
    expect(getComputedStyle(scroller()).maskImage).toBe('none');
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
  });

  it('does not make the page scroll sideways', () => {
    setup(8);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  });
});
