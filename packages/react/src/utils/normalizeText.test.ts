import { expect, it } from 'vitest';
import { normalizeText } from './normalizeText.js';

it('ignores accents, capital letters and spaces around', () => {
  expect(normalizeText('  Configurações ')).toBe('configuracoes');
  expect(normalizeText(null)).toBe('');
});
