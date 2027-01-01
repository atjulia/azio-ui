import { useId } from 'react';
import type { CSSProperties } from 'react';
import { useAppearance } from './appearance.ts';
import { swatches } from './BrandPicker.tsx';

const options = [{ value: '', label: 'Cores do Azio' }, ...swatches];

/** Paints the whole site with one click. */
export function BrandDots() {
  const { brand, setBrand } = useAppearance();
  const name = useId();
  return (
    <fieldset className="dots">
      <legend className="sr-only">Cor da marca</legend>
      {options.map(({ value, label }) => (
        <label
          key={label}
          title={label}
          style={value ? ({ '--dot': value } as CSSProperties) : undefined}
        >
          <input
            type="radio"
            name={name}
            className="sr-only"
            checked={brand === value}
            onChange={() => setBrand(value)}
          />
          <span className="sr-only">{label}</span>
        </label>
      ))}
    </fieldset>
  );
}
