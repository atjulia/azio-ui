/** Joins CSS classes, ignoring falsy values. Avoids depending on `clsx` for 3 lines. */
export function cx(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ');
}
