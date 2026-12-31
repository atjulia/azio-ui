'use client';

import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { parseColor } from '../../utils/color.js';
import { cx } from '../../utils/cx.js';
import { useCloseWhen } from '../../utils/useCloseWhen.js';
import { warn } from '../../utils/warn.js';
import { useFieldControl } from '../Field/useFieldControl.js';
import type { InputProps } from '../Input/index.js';
import { Popover, PopoverContent, PopoverTrigger } from '../Popover/index.js';
import { ColorPanel } from './ColorPanel.js';
import '../../styles/text-control.css';
import './ColorPicker.css';

export interface ColorSwatch {
  /** The color, as `#rrggbb`. */
  value: string;
  /** Its name, such as "Purple": the screen reader says it. */
  label: string;
}

export interface ColorPickerProps extends Omit<
  InputProps,
  'type' | 'value' | 'defaultValue' | 'onChange' | 'minLength' | 'maxLength' | 'pattern'
> {
  /** The color (controlled), as `#rrggbb`. Empty, `''`. Give back the `null` of `onValueChange`. */
  value?: string | null;
  /** Initial color (uncontrolled). */
  defaultValue?: string;
  /**
   * Called while typing and at each move in the panel. It receives the color as `#rrggbb`, in lowercase,
   * `''` when the field is empty, or `null` when what was typed is not a color, or not yet.
   */
  onValueChange?: (value: string | null) => void;
  /** Ready-made colors, at the end of the panel. */
  swatches?: readonly ColorSwatch[];
  /** Name of the group of ready-made colors, such as "Ready-made colors". Required with `swatches`. */
  swatchesLabel?: string;
  /** Name of the button that opens the panel, and of the panel, such as "Choose a color". */
  openLabel: string;
  /** Name of the horizontal axis of the area, such as "Saturation". */
  saturationLabel: string;
  /** Name of the vertical axis of the area, such as "Brightness". */
  brightnessLabel: string;
  /** Name of the bar with all the colors, such as "Hue". */
  hueLabel: string;
}

const read = (text: string) => (text.trim() ? parseColor(text) : '');

/**
 * Field for a color, which can be typed or chosen in a panel. It needs an accessible name: use it inside a
 * `Field` with a `Label`, or pass `aria-label`.
 *
 * It takes `#A651F0`, `a651f0` and `#fa0`, and writes them in the same way on leaving the field. The browser
 * does not send the form with something else: say it with `<FieldError when="invalid">`. There is no
 * transparency.
 *
 * In a form, `name` sends the color as `#rrggbb`, or the text as it was typed if it is not a color: check it
 * on the server too.
 *
 * `className` and `style` go to the container, which sets the width; the rest, to the `<input>`.
 *
 * ```tsx
 * <Field>
 *   <Label>Color of the project</Label>
 *   <ColorPicker
 *     value={color}
 *     onValueChange={setColor}
 *     openLabel="Choose a color"
 *     saturationLabel="Saturation"
 *     brightnessLabel="Brightness"
 *     hueLabel="Hue"
 *     swatchesLabel="Ready-made colors"
 *     swatches={[{ value: '#a651f0', label: 'Purple' }]}
 *   />
 *   <FieldError when="invalid">Enter a color such as #A651F0.</FieldError>
 * </Field>
 * ```
 */
export function ColorPicker({
  value: controlled,
  defaultValue = '',
  onValueChange,
  swatches,
  swatchesLabel,
  openLabel,
  saturationLabel,
  brightnessLabel,
  hueLabel,
  size = 'md',
  name,
  className,
  style,
  ref,
  onBlur,
  ...props
}: ColorPickerProps) {
  if (process.env.NODE_ENV !== 'production') {
    const colors = [controlled, defaultValue, ...(swatches ?? []).map((swatch) => swatch.value)];
    for (const color of colors)
      if (color && !parseColor(color))
        warn(`ColorPicker takes a color as #rrggbb, and got "${color}".`);
    if (swatches?.length && !swatchesLabel)
      warn('ColorPicker with `swatches` needs `swatchesLabel`.');
  }

  const inputRef = useRef<HTMLInputElement>(null);
  const control = useFieldControl({ ...props, ref: inputRef });
  useImperativeHandle(ref, () => inputRef.current!, []);
  const panelRef = useRef<HTMLDivElement>(null);
  useCloseWhen(control.disabled || props.readOnly, panelRef);

  const [internal, setInternal] = useState<string | null>(defaultValue);
  const given = controlled === undefined ? internal : controlled;
  const value = given && parseColor(given);
  // While it is being edited, and after that if it is not a color.
  const [draft, setDraft] = useState<string | null>(null);
  const typed = draft === null ? value : read(draft);

  // The text follows a change that did not come from typing.
  const [last, setLast] = useState(value);
  if (value !== last) {
    setLast(value);
    // Halfway through a color there is no value, whether the application keeps `null` or turns it into `''`.
    const isTyping = typed === null && !value && last !== null;
    if (value !== typed && !isTyping) setDraft(null);
  }

  /** React keeps a change to the same text, and may apply it again after the text has followed `value`. */
  const edit = (next: string) => {
    if (next !== draft) setDraft(next);
  };

  const change = (next: string | null) => {
    if (next === value) return;
    setInternal(next);
    onValueChange?.(next);
  };

  // `form.reset()`, and React after a form action, only know the inputs that hold their own value.
  const isControlled = controlled !== undefined;
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const reset = () => {
      setDraft(null);
      if (!isControlled) setInternal(defaultValue);
    };
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [isControlled, defaultValue]);

  // From the first time on: it keeps the hue of a gray, and stays there during the exit.
  const [hasOpened, setHasOpened] = useState(false);
  const text = draft ?? value ?? '';

  const sample = (
    <span
      className="azio-color-picker__sample"
      data-empty={value ? undefined : ''}
      style={{ '--_color': value || 'transparent' } as CSSProperties}
    />
  );

  return (
    <div className={cx('azio-color-picker', className)} style={style}>
      <Popover>
        <div className="azio-text-control azio-text-box azio-color-picker__box" data-size={size}>
          {props.readOnly ? (
            sample
          ) : (
            <PopoverTrigger
              variant="ghost"
              aria-label={openLabel}
              disabled={control.disabled}
              className="azio-color-picker__opener"
            >
              {sample}
            </PopoverTrigger>
          )}
          <input
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder="#RRGGBB"
            {...control}
            type="text"
            // The same that `parseColor` takes. The spaces around it are out before this.
            pattern="#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})"
            className="azio-text-box__input azio-color-picker__input"
            value={text}
            onChange={(event) => {
              const next = event.target.value.trim();
              edit(next);
              change(read(next));
            }}
            onBlur={(event) => {
              onBlur?.(event);
              if (typed !== null) setDraft(null);
            }}
          />
        </div>
        {name && (
          <input
            type="hidden"
            name={name}
            form={props.form}
            disabled={control.disabled}
            value={value || text}
          />
        )}
        <PopoverContent
          ref={panelRef}
          // The same name as the button, which is not there with `readOnly`.
          aria-label={openLabel}
          // Before it shows, so that the position already takes the size of the panel into account.
          onBeforeToggle={(event) => {
            if (event.newState === 'open' && !hasOpened) setHasOpened(true);
          }}
          onToggle={(event) => {
            if (event.newState !== 'open') return;
            event.currentTarget.querySelector<HTMLElement>('input[tabindex="0"]')?.focus();
          }}
          className="azio-color-picker__panel"
        >
          {hasOpened && (
            <ColorPanel
              value={value || ''}
              onValueChange={change}
              saturationLabel={saturationLabel}
              brightnessLabel={brightnessLabel}
              hueLabel={hueLabel}
              swatches={swatches}
              swatchesLabel={swatchesLabel}
            />
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}
