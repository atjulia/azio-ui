import { createThemeCss } from '@azio-ui/tokens';
import { useSyncExternalStore } from 'react';

type Theme = 'system' | 'light' | 'dark';

interface Appearance {
  theme: Theme;
  /** `#rrggbb`, or empty for the colors of Azio. */
  brand: string;
}

const initial: Appearance = { theme: 'system', brand: '' };
const listeners = new Set<() => void>();
let current: Appearance | null = null;

function read(): Appearance {
  try {
    return {
      theme: (localStorage.getItem('azio-theme') as Theme | null) ?? 'system',
      brand: localStorage.getItem('azio-brand') ?? '',
    };
  } catch {
    return initial;
  }
}

function save(key: string, value: string) {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // Without storage, the choice lasts until the page closes.
  }
}

/** The same that the script in `index.html` does before the page shows up. */
function apply({ theme, brand }: Appearance) {
  const root = document.documentElement;
  if (theme === 'system') delete root.dataset['theme'];
  else root.dataset['theme'] = theme;

  const css = brand ? createThemeCss({ action: brand, accent: brand }) : '';
  save('azio-brand-css', css);
  let style = document.getElementById('azio-brand');
  if (!style) {
    style = document.createElement('style');
    style.id = 'azio-brand';
    document.head.append(style);
  }
  style.textContent = css;
}

function update(next: Partial<Appearance>) {
  current = { ...(current ?? read()), ...next };
  save('azio-theme', current.theme === 'system' ? '' : current.theme);
  save('azio-brand', current.brand);
  apply(current);
  listeners.forEach((listener) => listener());
}

/** Another tab, or the page around an example, changed it. */
function onStorage({ key }: StorageEvent) {
  if (key !== 'azio-theme' && key !== 'azio-brand') return;
  current = read();
  apply(current);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) addEventListener('storage', onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) removeEventListener('storage', onStorage);
  };
}

const darkQuery = '(prefers-color-scheme: dark)';

function subscribeToSystem(listener: () => void) {
  const query = matchMedia(darkQuery);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
}

export function useAppearance() {
  const appearance = useSyncExternalStore(
    subscribe,
    () => (current ??= read()),
    () => initial,
  );
  const isSystemDark = useSyncExternalStore(
    subscribeToSystem,
    () => matchMedia(darkQuery).matches,
    () => false,
  );
  return {
    brand: appearance.brand,
    isDark: appearance.theme === 'system' ? isSystemDark : appearance.theme === 'dark',
    /** Choosing what the system already uses goes back to following it. */
    setDark: (isDark: boolean) =>
      update({ theme: isDark === isSystemDark ? 'system' : isDark ? 'dark' : 'light' }),
    setBrand: (brand: string) => update({ brand }),
  };
}
