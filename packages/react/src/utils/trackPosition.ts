export type FloatingSide = 'top' | 'bottom' | 'start' | 'end';
export type FloatingAlign = 'start' | 'center' | 'end';

const direction = (element: Element) => getComputedStyle(element).direction;

/**
 * O CSS de `styles/floating.css` posiciona sozinho, salvo em dois casos: navegadores sem
 * `position-area` completo e o Firefox, que erra quando a direção do texto do trecho difere da
 * direção da página.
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

  // O espaço até a âncora vem do CSS; aqui ele passa a fazer parte da coordenada.
  style.margin = '';
  const { marginTop, marginLeft } = getComputedStyle(floating);
  const gap = parseFloat(vertical ? marginTop : marginLeft);

  const box = anchor.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = floating;
  const { clientWidth, clientHeight } = document.documentElement;

  /** Do lado pedido, ou do oposto quando só lá cabe. */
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
 * Mantém uma camada aberta junto da âncora quando o CSS não consegue. Devolve a função que para
 * de acompanhar. Pode ser removido quando os dois casos acima deixarem de existir.
 */
export function trackPosition(floating: HTMLElement, anchor: Element): () => void {
  if (cssPositions(anchor)) return () => {};

  const update = () => place(floating, anchor);
  update();
  // Captura: a rolagem de um contêiner interno também move a âncora.
  window.addEventListener('scroll', update, { capture: true, passive: true });
  window.addEventListener('resize', update);
  return () => {
    window.removeEventListener('scroll', update, { capture: true });
    window.removeEventListener('resize', update);
  };
}
