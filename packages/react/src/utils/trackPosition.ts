export type FloatingSide = 'top' | 'bottom' | 'start' | 'end';
export type FloatingAlign = 'start' | 'center' | 'end';

const direction = (element: Element) => getComputedStyle(element).direction;

/**
 * The CSS in `styles/floating.css` does the positioning alone, except in two cases: browsers
 * without full `position-area` support and Firefox, which gets it wrong when the text direction of
 * the section differs from the direction of the page.
 */
function cssPositions(anchor: Element) {
  return (
    CSS.supports('position-area', 'self-block-end') &&
    direction(anchor) === direction(document.documentElement)
  );
}

function place(floating: HTMLElement, anchor: Element) {
  const { style, dataset } = floating;
  const side = dataset['side'] as FloatingSide;
  const align = dataset['align'] as FloatingAlign;
  const rtl = direction(anchor) === 'rtl';
  const vertical = side === 'top' || side === 'bottom';

  // The gap to the anchor comes from CSS; here it becomes part of the coordinate.
  style.margin = '';
  const { marginTop, marginLeft } = getComputedStyle(floating);
  const gap = parseFloat(vertical ? marginTop : marginLeft);

  const box = anchor.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = floating;
  const { clientWidth, clientHeight } = document.documentElement;

  /** On the requested side, or on the opposite one when it only fits there. */
  const beside = (start: number, end: number, size: number, limit: number, before: boolean) => {
    const positions = [start - gap - size, end + gap];
    const [preferred, opposite] = before ? positions : positions.reverse();
    const fits = (position: number) => position >= 0 && position + size <= limit;
    return !fits(preferred!) && fits(opposite!) ? opposite! : preferred!;
  };
  const along = (start: number, end: number, size: number) => {
    if (align === 'center') return (start + end - size) / 2;
    return (align === 'start') !== (vertical && rtl) ? start : end - size;
  };
  const clamp = (position: number, size: number, limit: number) =>
    Math.max(0, Math.min(position, limit - size));

  const left = vertical
    ? along(box.left, box.right, width)
    : beside(box.left, box.right, width, clientWidth, (side === 'start') !== rtl);
  const top = vertical
    ? beside(box.top, box.bottom, height, clientHeight, side === 'top')
    : along(box.top, box.bottom, height);

  style.setProperty('position-area', 'none');
  style.setProperty('position-try-fallbacks', 'none');
  style.inset = 'auto';
  style.margin = '0';
  style.left = `${clamp(left, width, clientWidth)}px`;
  style.top = `${clamp(top, height, clientHeight)}px`;
}

/**
 * Keeps an open layer next to its anchor when CSS cannot. Returns the function that stops the
 * tracking. Can be removed once the two cases above no longer exist.
 */
export function trackPosition(floating: HTMLElement, anchor: Element): () => void {
  if (cssPositions(anchor)) return () => {};

  const update = () => place(floating, anchor);
  update();
  // Capture: scrolling an inner container also moves the anchor.
  window.addEventListener('scroll', update, { capture: true, passive: true });
  window.addEventListener('resize', update);
  return () => {
    window.removeEventListener('scroll', update, { capture: true });
    window.removeEventListener('resize', update);
  };
}
