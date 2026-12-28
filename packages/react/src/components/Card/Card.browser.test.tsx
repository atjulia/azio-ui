import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Button } from '../Button/index.js';
import { Card, CardButton, CardHeader, CardTitle } from './Card.js';

function setup() {
  const onOpen = vi.fn();
  const onRemove = vi.fn();
  render(
    <Card data-testid="card" color="pink" style={{ inlineSize: 300, blockSize: 200 }}>
      <CardHeader>
        <CardTitle>
          <CardButton onClick={onOpen}>Website</CardButton>
        </CardTitle>
        <Button onClick={onRemove}>Remove</Button>
      </CardHeader>
      <p>Updated today</p>
    </Card>,
  );
  return { onOpen, onRemove, card: screen.getByTestId('card') };
}

describe('Card in the browser', () => {
  it('opens on a click anywhere, except on another button', async () => {
    const { onOpen, onRemove, card } = setup();
    await userEvent.click(card, { position: { x: 150, y: 180 } });
    expect(onOpen).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onRemove).toHaveBeenCalledOnce();
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('the two actions work with the keyboard, each on its own', async () => {
    const { onOpen, onRemove } = setup();
    screen.getByRole('button', { name: 'Website' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(onOpen).toHaveBeenCalledOnce();
    expect(onRemove).not.toHaveBeenCalled();
    screen.getByRole('button', { name: 'Remove' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(onRemove).toHaveBeenCalledOnce();
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it('is tinted by its color, and plain without one', () => {
    render(
      <>
        <Card data-testid="blue" color="blue" />
        <Card data-testid="plain" />
      </>,
    );
    const { card } = setup();
    const image = (element: Element) => getComputedStyle(element).backgroundImage;
    expect(image(screen.getByTestId('plain'))).toBe('none');
    expect(image(card)).toContain('gradient');
    expect(image(card)).not.toBe(image(screen.getByTestId('blue')));
  });

  it('long text without spaces does not overflow', () => {
    render(
      <Card data-testid="long" style={{ inlineSize: 200 }}>
        <CardHeader>
          <CardTitle>
            <CardButton>{'word'.repeat(40)}</CardButton>
          </CardTitle>
          <Button size="sm">Go</Button>
        </CardHeader>
      </Card>,
    );
    const card = screen.getByTestId('long');
    expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
  });
});
