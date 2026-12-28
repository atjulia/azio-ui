import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { trackPosition } from './trackPosition.js';
import type { FloatingAlign, FloatingSide } from './trackPosition.js';

/** The position math, with fixed sizes: an 800 × 600 page and a 100 × 50 layer, 4 px away. */
const supports = vi.fn(() => false);
let stop = () => {};

beforeEach(() => {
  vi.stubGlobal('CSS', { supports });
  vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(800);
  vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(600);
  document.head.innerHTML = '<style>.layer { margin: 4px }</style>';
});

afterEach(() => {
  stop();
  supports.mockReturnValue(false);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.head.innerHTML = '';
  document.body.innerHTML = '';
});

interface Options {
  side?: FloatingSide;
  align?: FloatingAlign;
  dir?: 'ltr' | 'rtl';
  /** Corner of the anchor, which measures 60 × 20. */
  at?: [left: number, top: number];
}

function setup({ side = 'bottom', align = 'start', dir = 'ltr', at = [300, 200] }: Options = {}) {
  const anchor = document.createElement('button');
  anchor.style.direction = dir;
  const box = { at };
  anchor.getBoundingClientRect = () => new DOMRect(...box.at, 60, 20);

  const floating = document.createElement('div');
  floating.className = 'layer';
  floating.dataset['side'] = side;
  floating.dataset['align'] = align;
  Object.defineProperties(floating, { offsetWidth: { value: 100 }, offsetHeight: { value: 50 } });
  document.body.append(anchor, floating);

  stop = trackPosition(floating, anchor);
  const position = () => [parseFloat(floating.style.left), parseFloat(floating.style.top)];
  return { box, position };
}

describe('trackPosition', () => {
  it.each<[string, Options, [number, number]]>([
    ['below, at the start', {}, [300, 224]],
    ['below, at the end', { align: 'end' }, [260, 224]],
    ['below, at the center', { align: 'center' }, [280, 224]],
    ['below, at the start, in RTL', { dir: 'rtl' }, [260, 224]],
    ['below, at the end, in RTL', { dir: 'rtl', align: 'end' }, [300, 224]],
    ['above', { side: 'top', align: 'center' }, [280, 146]],
    ['beside, at the end', { side: 'end', align: 'center' }, [364, 185]],
    ['beside, at the start', { side: 'start', align: 'center' }, [196, 185]],
    ['beside, at the end, in RTL', { side: 'end', align: 'center', dir: 'rtl' }, [196, 185]],
    ['beside, at the start, in RTL', { side: 'start', align: 'center', dir: 'rtl' }, [364, 185]],
    ['beside, aligned to the top', { side: 'end' }, [364, 200]],
    ['beside, aligned to the top, in RTL', { side: 'end', dir: 'rtl' }, [196, 200]],
  ])('%s', (_, options, expected) => {
    expect(setup(options).position()).toEqual(expected);
  });

  it.each<[string, Options, [number, number]]>([
    ['no room below, goes above', { at: [300, 570] }, [300, 516]],
    ['no room above, goes below', { side: 'top', at: [300, 10] }, [300, 34]],
    ['no room at the end, goes to the start', { side: 'end', at: [730, 200] }, [626, 200]],
    ['near the right edge, stays on screen', { at: [780, 200] }, [700, 224]],
    ['near the left edge, stays on screen', { align: 'end', at: [0, 200] }, [0, 224]],
  ])('%s', (_, options, expected) => {
    expect(setup(options).position()).toEqual(expected);
  });

  it('follows scrolling and resizing, until stopped', () => {
    const { box, position } = setup();
    box.at = [300, 100];
    window.dispatchEvent(new Event('scroll'));
    expect(position()).toEqual([300, 124]);
    box.at = [200, 100];
    window.dispatchEvent(new Event('resize'));
    expect(position()).toEqual([200, 124]);

    stop();
    box.at = [0, 0];
    window.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new Event('resize'));
    expect(position()).toEqual([200, 124]);
  });

  it('does nothing when CSS positions, unless the direction of the section differs from the page', () => {
    supports.mockReturnValue(true);
    document.documentElement.style.direction = 'ltr';
    expect(setup().position()).toEqual([NaN, NaN]);
    expect(setup({ dir: 'rtl' }).position()).toEqual([260, 224]);
    document.documentElement.style.direction = '';
  });
});
