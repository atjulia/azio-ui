/** Espera as transições em curso. O Spinner é uma animação sem fim, então não entra na conta. */
export async function transitionsSettled() {
  const transitions = document.getAnimations().filter((item) => item instanceof CSSTransition);
  await Promise.allSettled(transitions.map(({ finished }) => finished));
}
