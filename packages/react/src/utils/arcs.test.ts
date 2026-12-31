import { describe, expect, it } from 'vitest';
import { toArc, toArcs } from './arcs.js';
import type { Arc } from './arcs.js';

/** Where it starts and ends on screen, with the round ends. */
const span = (arc: Arc | null, cap: number) =>
  arc && [arc.offset - cap / 2, arc.offset + arc.dash + cap / 2].map((end) => Math.round(end));

describe('toArc', () => {
  it('has the round ends inside the length', () => {
    expect(span(toArc(0, 90, 10), 10)).toEqual([0, 90]);
    expect(span(toArc(25, 50, 6), 6)).toEqual([25, 75]);
  });

  it('is a dot when it is shorter than the ends, nothing at zero, and closed at 100', () => {
    expect(span(toArc(0, 1, 10), 10)).toEqual([0, 10]);
    expect(toArc(0, 0, 10)).toBeNull();
    expect(toArc(0, 100, 10)).toEqual({ dash: 100, offset: 0 });
  });
});

describe('toArcs', () => {
  const spans = (parts: { value: number; max?: number }[], whole = 0) =>
    toArcs(parts, whole, 4, 2).map((arc) => span(arc, 4));

  it('goes around in the order of the parts, with a gap between them', () => {
    expect(spans([{ value: 1 }, { value: 1 }, { value: 2 }])).toEqual([
      [1, 24],
      [26, 49],
      [51, 99],
    ]);
  });

  it('leaves empty what is missing for the whole, and for the limit of each part', () => {
    expect(spans([{ value: 25 }], 100)).toEqual([[1, 24]]);
    expect(spans([{ value: 25, max: 50 }, { value: 50 }])).toEqual([
      [1, 25],
      [51, 99],
    ]);
    // More than the whole: the parts are the whole.
    expect(spans([{ value: 3 }, { value: 3 }], 4)).toEqual([
      [1, 49],
      [51, 99],
    ]);
  });

  it('a small part still shows, without going over the others', () => {
    const [small, large] = spans([{ value: 1 }, { value: 999 }]);
    expect(small).toEqual([1, 5]);
    expect(large![0]).toBe(7);
    expect(large![1]).toBe(99);
  });

  it('a single part closes the circle, and zero has no arc', () => {
    expect(toArcs([{ value: 5 }], 0, 4, 2)).toEqual([{ dash: 100, offset: 0 }]);
    expect(spans([{ value: 0 }, { value: 5 }])[0]).toBeNull();
    expect(spans([{ value: 0 }, { value: 0 }])).toEqual([null, null]);
    expect(spans([{ value: 0, max: 5 }, { value: 5 }])[0]).toBeNull();
    expect(toArcs([], 0, 4, 2)).toEqual([]);
  });

  it('what cannot be drawn counts as zero, without taking the others with it', () => {
    for (const value of [Infinity, NaN, -5])
      expect(spans([{ value }, { value: 1 }, { value: 1 }])).toEqual([null, [1, 49], [51, 99]]);
    expect(spans([{ value: 1 }, { value: 1 }], Infinity)).toEqual([
      [1, 49],
      [51, 99],
    ]);
  });

  it('what is not a number counts as zero, and many parts still fit', () => {
    expect(spans([{ value: NaN }, { value: -3 }, { value: 2 }]).slice(0, 2)).toEqual([null, null]);
    const many = spans(Array.from({ length: 40 }, () => ({ value: 1 })));
    expect(many.every((ends) => ends!.every(Number.isFinite))).toBe(true);
  });
});
