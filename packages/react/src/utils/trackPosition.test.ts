import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { trackPosition } from './trackPosition.js';
import type { FloatingAlign, FloatingSide } from './trackPosition.js';

/** As contas de posição, com medidas fixas: página de 800 × 600 e camada de 100 × 50, a 4 px. */
const supports = vi.fn(() => false);
let stop = () => {};

beforeEach(() => {
  vi.stubGlobal('CSS', { supports });
  vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(800);
  vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(600);
  document.head.innerHTML = '<style>.camada { margin: 4px }</style>';
});

afterEach(() => {
  stop();
  supports.mockReturnValue(false);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.head.innerHTML = '';
  document.body.innerHTML = '';
});

interface Options {
  side?: FloatingSide;
  align?: FloatingAlign;
  dir?: 'ltr' | 'rtl';
  /** Canto da âncora, que mede 60 × 20. */
  at?: [left: number, top: number];
}

function setup({ side = 'bottom', align = 'start', dir = 'ltr', at = [300, 200] }: Options = {}) {
  const anchor = document.createElement('button');
  anchor.style.direction = dir;
  const box = { at };
  anchor.getBoundingClientRect = () => new DOMRect(...box.at, 60, 20);

  const floating = document.createElement('div');
  floating.className = 'camada';
  floating.dataset['side'] = side;
  floating.dataset['align'] = align;
  Object.defineProperties(floating, { offsetWidth: { value: 100 }, offsetHeight: { value: 50 } });
  document.body.append(anchor, floating);

  stop = trackPosition(floating, anchor);
  const position = () => [parseFloat(floating.style.left), parseFloat(floating.style.top)];
  return { box, position };
}

describe('trackPosition', () => {
  it.each<[string, Options, [number, number]]>([
    ['abaixo, no início', {}, [300, 224]],
    ['abaixo, no fim', { align: 'end' }, [260, 224]],
    ['abaixo, no centro', { align: 'center' }, [280, 224]],
    ['abaixo, no início, em RTL', { dir: 'rtl' }, [260, 224]],
    ['abaixo, no fim, em RTL', { dir: 'rtl', align: 'end' }, [300, 224]],
    ['acima', { side: 'top', align: 'center' }, [280, 146]],
    ['ao lado, no fim', { side: 'end', align: 'center' }, [364, 185]],
    ['ao lado, no início', { side: 'start', align: 'center' }, [196, 185]],
    ['ao lado, no fim, em RTL', { side: 'end', align: 'center', dir: 'rtl' }, [196, 185]],
    ['ao lado, no início, em RTL', { side: 'start', align: 'center', dir: 'rtl' }, [364, 185]],
    ['ao lado, alinhado ao topo', { side: 'end' }, [364, 200]],
    ['ao lado, alinhado ao topo, em RTL', { side: 'end', dir: 'rtl' }, [196, 200]],
  ])('%s', (_, options, expected) => {
    expect(setup(options).position()).toEqual(expected);
  });

  it.each<[string, Options, [number, number]]>([
    ['sem espaço abaixo, vai para cima', { at: [300, 570] }, [300, 516]],
    ['sem espaço acima, vai para baixo', { side: 'top', at: [300, 10] }, [300, 34]],
    ['sem espaço no fim, vai para o início', { side: 'end', at: [730, 200] }, [626, 200]],
    ['perto da borda direita, não sai da tela', { at: [780, 200] }, [700, 224]],
    ['perto da borda esquerda, não sai da tela', { align: 'end', at: [0, 200] }, [0, 224]],
  ])('%s', (_, options, expected) => {
    expect(setup(options).position()).toEqual(expected);
  });

  it('acompanha a rolagem e o redimensionamento, até parar', () => {
    const { box, position } = setup();
    box.at = [300, 100];
    window.dispatchEvent(new Event('scroll'));
    expect(position()).toEqual([300, 124]);
    box.at = [200, 100];
    window.dispatchEvent(new Event('resize'));
    expect(position()).toEqual([200, 124]);

    stop();
    box.at = [0, 0];
    window.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new Event('resize'));
    expect(position()).toEqual([200, 124]);
  });

  it('não age quando o CSS posiciona, salvo se a direção do trecho difere da página', () => {
    supports.mockReturnValue(true);
    document.documentElement.style.direction = 'ltr';
    expect(setup().position()).toEqual([NaN, NaN]);
    expect(setup({ dir: 'rtl' }).position()).toEqual([260, 224]);
    document.documentElement.style.direction = '';
  });
});
