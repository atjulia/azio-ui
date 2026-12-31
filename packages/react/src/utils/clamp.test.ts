import { expect, it } from 'vitest';
import { clamp, toAmount } from './clamp.js';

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

it.each([
  [3, 3],
  [-3, 0],
  [NaN, 0],
  [Infinity, 0],
  [undefined, 0],
])('toAmount(%d) is %d', (value, expected) => {
  expect(toAmount(value)).toBe(expected);
});
