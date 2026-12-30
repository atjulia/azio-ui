import { clamp } from './clamp.js';

/** A piece of a circle, with the whole circle being 100: what `stroke-dasharray` and `stroke-dashoffset` need. */
export interface Arc {
  dash: number;
  offset: number;
}

const FULL: Arc = { dash: 100, offset: 0 };

/**
 * From `start`, `length` long, with the round ends inside it: added to it, as SVG does, they would make
 * 90% look complete. `cap` is the thickness of the line. What is not zero shows at least as a dot.
 */
export function toArc(start: number, length: number, cap: number): Arc | null {
  if (length <= 0) return null;
  if (length >= 100) return FULL;
  // Safari does not draw the ends of a line of length zero.
  const dash = Math.max(length - cap, 0.01);
  return { dash, offset: start + cap / 2 };
}

interface Part {
  value: number;
  max?: number | undefined;
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

/** Shares of 100, none of them smaller than `least`: the others give way. */
function toShares(sizes: number[], whole: number, least: number) {
  const small = new Set<number>();
  for (;;) {
    const room = 100 - small.size * least;
    const rest = whole - sum(sizes.filter((_, index) => small.has(index)));
    const share = (size: number) => (size / rest) * room;
    const next = sizes.findIndex(
      (size, index) => size > 0 && !small.has(index) && share(size) < least,
    );
    if (next < 0)
      return sizes.map((size, index) => (small.has(index) ? least : size && share(size)));
    small.add(next);
  }
}

/** One arc for each part of a whole, one after the other, with a `gap` between them. */
export function toArcs(parts: readonly Part[], whole: number, cap: number, gap: number) {
  const values = parts.map(({ value }) => clamp(value, Infinity));
  const sizes = parts.map(({ max }, index) => Math.max(values[index]!, clamp(max ?? 0, Infinity)));
  const count = sizes.filter((size) => size > 0).length;
  const total = Math.max(clamp(whole, Infinity), sum(sizes));
  const shares = toShares(sizes, total, Math.min(cap + gap, 100 / Math.max(count, 1)));

  let end = 0;
  return shares.map((share, index) => {
    const start = end;
    end += share;
    if (share >= 100 && values[index] === sizes[index]) return FULL;
    const length = (share - gap) * (values[index]! / (sizes[index] || 1));
    return toArc(start + gap / 2, length, cap);
  });
}
