import { isDay } from './day.js';

const shown = new Set<unknown>();

/**
 * A mistake in how a component is used, once for each. Call it inside
 * `if (process.env.NODE_ENV !== 'production')`: the bundler of the application takes it out of production,
 * as it does with the warnings of React.
 */
export function warn(message: string, element?: Element) {
  const key = element ?? message;
  if (shown.has(key)) return;
  shown.add(key);
  console.warn(`Azio: ${message}`, ...(element ? [element] : []));
}

/** Without a name, a screen reader only says "edit text". The `placeholder` goes away while typing. */
export function warnWithoutName(
  control: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null,
) {
  if (!control || control.labels?.length || control.title) return;
  if (control.hasAttribute('aria-label') || control.hasAttribute('aria-labelledby')) return;
  warn(
    'this control has no accessible name. Put it in a Field with a Label, or pass aria-label. ' +
      'In a Field, the id goes on the Field, and not on the control.',
    control,
  );
}

/** What is not a day shows as nothing, and the value would seem to be missing. */
export function warnWithoutDay(component: string, days: Record<string, string | null | undefined>) {
  for (const [prop, day] of Object.entries(days))
    if (day && !isDay(day))
      warn(`${component} takes a day as YYYY-MM-DD, and \`${prop}\` got "${day}".`);
}
