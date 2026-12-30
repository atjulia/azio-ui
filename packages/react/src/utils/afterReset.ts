/** Calls it after `form.reset()`, when the fields already have their first value. Returns how to stop. */
export function afterReset(form: HTMLFormElement | null, callback: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const reset = () => {
    timer = setTimeout(callback);
  };
  form?.addEventListener('reset', reset);
  return () => {
    clearTimeout(timer);
    form?.removeEventListener('reset', reset);
  };
}
