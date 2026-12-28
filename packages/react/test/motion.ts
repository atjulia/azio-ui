const nextFrame = () => new Promise(requestAnimationFrame);

/** Transitions and animations in progress. The Spinner never ends, so it does not count. */
const running = () =>
  document
    .getAnimations()
    .filter(
      ({ effect, playState }) =>
        playState !== 'finished' && effect?.getComputedTiming().endTime !== Infinity,
    );

/**
 * Waits for the motion in progress to finish.
 *
 * On slow machines, it may only start in the frame after the change: that is why this waits a frame
 * before looking, and looks again until there is nothing left.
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
