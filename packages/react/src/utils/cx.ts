/** Junta classes CSS ignorando valores falsos. Evita a dependência de `clsx` para 3 linhas. */
export function cx(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ');
}
