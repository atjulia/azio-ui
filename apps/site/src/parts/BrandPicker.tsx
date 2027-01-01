import { ColorPicker } from '@azio-ui/react';
import type { ColorPickerProps } from '@azio-ui/react';
import { useState } from 'react';
import { useAppearance } from './appearance.ts';

export const swatches = [
  { value: '#2563eb', label: 'Azul' },
  { value: '#7c3aed', label: 'Roxo' },
  { value: '#db2777', label: 'Rosa' },
  { value: '#dc2626', label: 'Vermelho' },
  { value: '#ea580c', label: 'Laranja' },
  { value: '#ca8a04', label: 'Amarelo' },
  { value: '#16a34a', label: 'Verde' },
  { value: '#0d9488', label: 'Verde-água' },
];

/** Changes the colors of the whole site, as an application would do with its own. */
export function BrandPicker(props: Partial<ColorPickerProps>) {
  const { brand, setBrand } = useAppearance();
  // While the code is being typed, the field has something that is not a color yet.
  const [isTyping, setIsTyping] = useState(false);
  return (
    <ColorPicker
      openLabel="Escolher uma cor"
      saturationLabel="Saturação"
      brightnessLabel="Brilho"
      hueLabel="Matiz"
      swatchesLabel="Cores prontas"
      swatches={swatches}
      placeholder="#7c3aed"
      {...props}
      value={isTyping ? null : brand}
      onValueChange={(value) => {
        setIsTyping(value === null);
        if (value !== null) setBrand(value);
      }}
    />
  );
}
