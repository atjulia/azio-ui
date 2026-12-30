/** Between 0 and `max`. What is not a number, such as the `NaN` of 0 tasks out of 0, counts as 0. */
export const clamp = (value: number, max: number) =>
  Math.min(Math.max(value || 0, 0), Math.max(max || 0, 0));
