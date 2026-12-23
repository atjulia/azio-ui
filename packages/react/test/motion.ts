const nextFrame = () => new Promise(requestAnimationFrame);

/**
 * Espera as transições em curso. O Spinner é uma animação sem fim, então não entra na conta.
 *
 * Em máquinas lentas, a transição pode começar só no quadro seguinte à mudança: por isso espera um
 * quadro antes de olhar, e olha de novo até não haver nenhuma.
 */
export async function transitionsSettled() {
  for (;;) {
    await nextFrame();
    await nextFrame();
    const transitions = document.getAnimations().filter((item) => item instanceof CSSTransition);
    if (transitions.length === 0) return;
    await Promise.allSettled(transitions.map(({ finished }) => finished));
  }
}
