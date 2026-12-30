'use client';

import { useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';
import { clamp } from '../../utils/clamp.js';
import { parseColor, toHex, toHsv } from '../../utils/color.js';
import type { Hsv } from '../../utils/color.js';
import type { ColorPickerProps } from './ColorPicker.js';

/** What each arrow changes in the area, wherever the focus is. */
const arrows: Record<string, ['saturation' | 'brightness', number]> = {
  ArrowLeft: ['saturation', -1],
  ArrowRight: ['saturation', 1],
  ArrowDown: ['brightness', -1],
  ArrowUp: ['brightness', 1],
};

interface ColorPanelProps extends Pick<
  ColorPickerProps,
  'saturationLabel' | 'brightnessLabel' | 'hueLabel' | 'swatches' | 'swatchesLabel'
> {
  /** `#rrggbb`, or `''` without a color. */
  value: string;
  onValueChange: (value: string) => void;
}

/**
 * The area, the hue and the ready-made colors. `form=""` takes them out of the form around: only the
 * value of the `ColorPicker` is sent.
 */
export function ColorPanel({
  value,
  onValueChange,
  saturationLabel,
  brightnessLabel,
  hueLabel,
  swatches,
  swatchesLabel,
}: ColorPanelProps) {
  const name = useId();
  const saturationRef = useRef<HTMLInputElement>(null);
  const brightnessRef = useRef<HTMLInputElement>(null);
  // One stop of the Tab for the two: the last one used.
  const [stop, setStop] = useState<'saturation' | 'brightness'>('saturation');

  // More than the value says: a gray has no hue, and the hue has to stay where it was. Without a color,
  // the first move already gives a strong one.
  const [color, setColor] = useState<Hsv>(() =>
    value
      ? toHsv(value, { hue: 0, saturation: 0, brightness: 0 })
      : { hue: 0, saturation: 100, brightness: 100 },
  );
  if (value && toHex(color) !== value) setColor(toHsv(value, color));

  const change = (part: Partial<Hsv>) => {
    const next = { ...color, ...part };
    setColor(next);
    const hex = toHex(next);
    if (hex !== value) onValueChange(hex);
  };

  const pick = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    change({
      saturation: clamp(((event.clientX - box.left) / box.width) * 100, 100),
      brightness: 100 - clamp(((event.clientY - box.top) / box.height) * 100, 100),
    });
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const arrow = arrows[event.key];
    if (!arrow) return;
    event.preventDefault();
    const [part, direction] = arrow;
    // The screen reader says what changed.
    (part === 'saturation' ? saturationRef : brightnessRef).current?.focus();
    const step = event.shiftKey ? 10 : 1;
    change({ [part]: clamp(Math.round(color[part]) + direction * step, 100) });
  };

  const range = (part: keyof Hsv, max: number, unit: string) => ({
    type: 'range',
    form: '',
    max,
    value: Math.round(color[part]),
    'aria-valuetext': `${Math.round(color[part])}${unit}`,
    onChange: (event: { target: HTMLInputElement }) =>
      change({ [part]: event.target.valueAsNumber }),
  });

  return (
    <div
      className="azio-color-panel"
      style={
        {
          '--_hue': `hsl(${color.hue} 100% 50%)`,
          '--_color': toHex(color),
        } as CSSProperties
      }
    >
      {/* The two sliders inside are what has a role; this only takes the pointer and the arrows to them.
          Colors have no reading direction: the same in RTL. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div
        dir="ltr"
        className="azio-color-panel__area"
        onKeyDown={handleKeyDown}
        // The browser would take the focus to the panel.
        onMouseDown={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          (stop === 'saturation' ? saturationRef : brightnessRef).current?.focus({
            preventScroll: true,
          });
          pick(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) pick(event);
        }}
      >
        <input
          {...range('saturation', 100, '%')}
          ref={saturationRef}
          aria-label={saturationLabel}
          tabIndex={stop === 'saturation' ? 0 : -1}
          onFocus={() => setStop('saturation')}
        />
        <input
          {...range('brightness', 100, '%')}
          ref={brightnessRef}
          aria-label={brightnessLabel}
          tabIndex={stop === 'brightness' ? 0 : -1}
          onFocus={() => setStop('brightness')}
        />
        <span
          className="azio-color-panel__thumb"
          style={{ left: `${color.saturation}%`, top: `${100 - color.brightness}%` }}
        />
      </div>
      <input
        {...range('hue', 360, '°')}
        dir="ltr"
        aria-label={hueLabel}
        className="azio-color-panel__hue"
      />
      {swatches && swatches.length > 0 && (
        <div role="radiogroup" aria-label={swatchesLabel} className="azio-color-panel__swatches">
          {swatches.map((swatch) => {
            const hex = parseColor(swatch.value) ?? '';
            return (
              <input
                key={swatch.value}
                type="radio"
                form=""
                name={name}
                aria-label={swatch.label}
                checked={hex !== '' && hex === value}
                onChange={() => onValueChange(hex)}
                className="azio-color-panel__swatch"
                style={{ '--_color': hex } as CSSProperties}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
