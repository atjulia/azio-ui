/** Without accents or capital letters, for searching. */
export const normalizeText = (text: string | null) =>
  (text ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase();

/** The words of a search, for `hasWords`. */
export const searchWords = (query: string) => normalizeText(query).split(/\s+/);

/** Whether every word is somewhere in the texts, in any order. */
export function hasWords(texts: readonly (string | undefined)[], words: readonly string[]) {
  const text = normalizeText(texts.join(' '));
  return words.every((word) => text.includes(word));
}
