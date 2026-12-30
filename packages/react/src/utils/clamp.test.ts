import { expect, it } from 'vitest';
import { clamp } from './clamp.js';

it.each([
  [3, 10, 3],
  [-3, 10, 0],
  [30, 10, 10],
  [NaN, 10, 0],
  [3, NaN, 0],
  [3, -1, 0],
  [Infinity, 10, 10],
])('clamp(%d, %d) is %d', (value, max, expected) => {
  expect(clamp(value, max)).toBe(expected);
});
