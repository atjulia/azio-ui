import axe from 'axe-core';
import { animationsSettled } from './motion.js';

/**
 * Runs axe-core on a container and returns the violations, in a format that reads well in the test
 * diff. Usage: `expect(await axeViolations(container)).toEqual([])`.
 *
 * Color contrast cannot be checked in jsdom (there is no layout). Turn `contrast` on only in
 * browser tests.
 */
export async function axeViolations(container: Element, { contrast = false } = {}) {
  // During an entrance, partial opacity changes the contrast.
  if (contrast) await animationsSettled();

  const results = await axe.run(container, {
    rules: { 'color-contrast': { enabled: contrast } },
  });
  return results.violations.map(({ id, help, nodes }) => ({
    id,
    help,
    targets: nodes.map((node) => node.target.join(' ')),
  }));
}
