import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Button } from '../Button/index.js';
import { Input } from '../Input/index.js';
import { InputGroup } from '../InputGroup/index.js';
import { Select } from '../Select/index.js';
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

  it('does not hide the icon of an InputGroup or the arrow of a Select', () => {
    const { container } = render(
      <Card>
        {/* Both let clicks through; without that, the point shows what is drawn on top. */}
        <style>{'.azio-input-group > svg, .azio-select::after { pointer-events: auto }'}</style>
        <InputGroup>
          <svg width="16" height="16" aria-hidden="true" />
          <Input aria-label="Email" />
        </InputGroup>
        <Select aria-label="State">
          <option>Santa Catarina</option>
        </Select>
        <CardTitle>
          <CardButton>Website</CardButton>
        </CardTitle>
      </Card>,
    );
    const topAt = (element: Element, x = 0.5, y = 0) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      return document.elementFromPoint(left + width * x, top + height / 2 + y);
    };
    const icon = container.querySelector('svg')!;
    const select = screen.getByRole('combobox');
    expect(topAt(icon)).toBe(icon);
    // The arrow is a pseudo-element of the container, 18px from the end. Its tip is below the middle.
    const arrow = 1 - 18 / select.getBoundingClientRect().width;
    expect(topAt(select, arrow, 2)).toBe(select.parentElement);
    // The fields themselves stay above the click area of the card.
    expect(topAt(screen.getByRole('textbox'))).toBe(screen.getByRole('textbox'));
    expect(topAt(select)).toBe(select);
  });

  it('is tinted by its color only with gradient', () => {
    render(
      <>
        <Card data-testid="color" color="blue" />
        <Card data-testid="blue" color="blue" gradient />
        <Card data-testid="pink" color="pink" gradient />
      </>,
    );
    const image = (id: string) => getComputedStyle(screen.getByTestId(id)).backgroundImage;
    expect(image('color')).toBe('none');
    expect(image('blue')).toContain('gradient');
    expect(image('pink')).not.toBe(image('blue'));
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
