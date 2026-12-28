import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Switch } from './Switch.js';

describe('Switch in the browser', () => {
  it.each(['ltr', 'rtl'])('the thumb stays inside the track in %s', (dir) => {
    document.documentElement.dir = dir;
    render(<Switch aria-label="Option" defaultChecked />);

    const track = screen.getByRole('switch');
    const { left } = getComputedStyle(track, '::before');
    // When on, the thumb moves to the end of the line: right in LTR, left in RTL.
    const travel = track.offsetWidth - track.offsetHeight;
    expect(parseFloat(left)).toBeCloseTo(dir === 'ltr' ? travel : -travel, 0);
  });
});
