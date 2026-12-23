const nextFrame = () => new Promise(requestAnimationFrame);

/** Transições e animações em curso. O Spinner não tem fim, então não entra na conta. */
const running = () =>
  document
    .getAnimations()
    .filter(
      ({ effect, playState }) =>
        playState !== 'finished' && effect?.getComputedTiming().endTime !== Infinity,
    );

/**
 * Espera o movimento em curso terminar.
 *
 * Em máquinas lentas, ele pode começar só no quadro seguinte à mudança: por isso espera um quadro
 * antes de olhar, e olha de novo até não haver nada.
 */
export async function animationsSettled() {
  for (;;) {
    await nextFrame();
    await nextFrame();
    const animations = running();
    if (animations.length === 0) return;
    await Promise.allSettled(animations.map(({ finished }) => finished));
  }
}
