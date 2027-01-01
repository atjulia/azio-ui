import { Moon, Sun } from 'lucide-react';
import { useId } from 'react';
import { useAppearance } from './appearance.ts';

const options = [
  { label: 'Claro', value: false, Icon: Sun },
  { label: 'Escuro', value: true, Icon: Moon },
];

/** What slides under the icons comes from the CSS, which knows the theme before React does. */
export function ThemeSwitch() {
  const { isDark, setDark } = useAppearance();
  const name = useId();
  return (
    <fieldset className="theme-switch">
      <legend className="sr-only">Tema</legend>
      {options.map(({ label, value, Icon }) => (
        <label key={label}>
          <input
            type="radio"
            name={name}
            className="sr-only"
            checked={isDark === value}
            onChange={() => setDark(value)}
          />
          <Icon />
          <span className="sr-only">{label}</span>
        </label>
      ))}
    </fieldset>
  );
}
