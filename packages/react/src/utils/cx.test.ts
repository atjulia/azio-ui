import { expect, it } from 'vitest';
import { cx } from './cx.js';

it('junta classes na ordem e ignora valores falsos', () => {
  expect(cx('a', undefined, 'b', null, false, '', 'c d')).toBe('a b c d');
  expect(cx()).toBe('');
});
