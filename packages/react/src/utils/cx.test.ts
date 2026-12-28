import { expect, it } from 'vitest';
import { cx } from './cx.js';

it('joins classes in order and ignores falsy values', () => {
  expect(cx('a', undefined, 'b', null, false, '', 'c d')).toBe('a b c d');
  expect(cx()).toBe('');
});
