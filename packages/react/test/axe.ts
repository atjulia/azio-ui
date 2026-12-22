import axe from 'axe-core';

/**
 * Roda o axe-core num container e devolve as violações, num formato legível no diff do
 * teste. Uso: `expect(await axeViolations(container)).toEqual([])`.
 *
 * Contraste de cor não é verificável no jsdom (não há layout). Ele é garantido nos testes
 * de `@azio-ui/tokens` e pelo addon de a11y do Storybook.
 */
export async function axeViolations(container: Element) {
  const results = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false } },
  });
  return results.violations.map(({ id, help, nodes }) => ({
    id,
    help,
    targets: nodes.map((node) => node.target.join(' ')),
  }));
}
