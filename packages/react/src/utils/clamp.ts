/** Between 0 and `max`. What is not a number, such as the `NaN` of 0 tasks out of 0, counts as 0. */
export const clamp = (value: number, max: number) =>
  Math.min(Math.max(value || 0, 0), Math.max(max || 0, 0));

/** A measure: from zero up. What cannot be drawn, such as the `Infinity` of 1 divided by 0, counts as 0. */
export const toAmount = (value = 0) => (Number.isFinite(value) ? Math.max(value, 0) : 0);
