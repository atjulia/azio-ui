import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Switch } from './Switch.js';

describe('Switch no navegador', () => {
  it.each(['ltr', 'rtl'])('o botão deslizante fica dentro do trilho em %s', (dir) => {
    document.documentElement.dir = dir;
    render(<Switch aria-label="Opção" defaultChecked />);

    const track = screen.getByRole('switch');
    const { left } = getComputedStyle(track, '::before');
    // Ligado, o botão anda para o fim da linha: direita em LTR, esquerda em RTL.
    const travel = track.offsetWidth - track.offsetHeight;
    expect(parseFloat(left)).toBeCloseTo(dir === 'ltr' ? travel : -travel, 0);
  });
});
