import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerHeader,
  DrawerTitle,
  Field,
  IconButton,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@azio-ui/react';
import { Menu as MenuIcon, X } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { version } from '../../../../packages/react/package.json';
import { REPOSITORY, url } from '../url.ts';
import { BrandDots } from './BrandDots.tsx';
import { BrandPicker } from './BrandPicker.tsx';
import { Search } from './Search.tsx';
import { Logo } from './Logo.tsx';
import { SiteNav } from './SiteNav.tsx';
import { ThemeSwitch } from './ThemeSwitch.tsx';

function onScroll(listener: () => void) {
  addEventListener('scroll', listener, { passive: true });
  return () => removeEventListener('scroll', listener);
}

export function Header({ section, path }: { section: string; path?: string }) {
  const isFloating = useSyncExternalStore(
    onScroll,
    () => scrollY > 8,
    () => false,
  );
  const current = (name: string) => (section === name ? 'page' : undefined);
  return (
    <header className="header" data-floating={isFloating || undefined} data-section={section}>
      <div className="header__inner">
        <MobileNav path={path} />
        <div className="header__start">
          <a href={url('/')} className="brand">
            <Logo />
            <span className="sr-only">AzioUI</span>
          </a>
          <a href={CHANGELOG} className="header__version">
            <span className="sr-only">Histórico de mudanças, versão </span>
            {version}
          </a>
        </div>
        <nav aria-label="Principal" className="header__nav">
          <a href={url('/guias/comecar/')} aria-current={current('guide')}>
            Guias
          </a>
          <a href={url('/componentes/')} aria-current={current('component')}>
            Componentes
          </a>
        </nav>
        <div className="header__end">
          <Search />
          <Brand />
          <ThemeSwitch />
          <a href={REPOSITORY} className="header__github">
            <GitHub />
            <span className="sr-only">Código no GitHub</span>
          </a>
          <a href={url('/guias/comecar/')} className="header__start-button">
            Começar
          </a>
        </div>
      </div>
    </header>
  );
}

export const CHANGELOG = `${REPOSITORY}/blob/main/packages/react/CHANGELOG.md`;

/** Lucide has no logos. */
function GitHub() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

/** The color of the brand, for the whole site. */
function Brand() {
  return (
    <Popover>
      <PopoverTrigger variant="ghost" size="sm" aria-label="Cor da marca" className="brand-button">
        <span />
      </PopoverTrigger>
      <PopoverContent size="sm" align="end" aria-label="Cor da marca">
        <div className="brand-panel">
          <p>O site inteiro muda com ela, e o contraste se ajusta sozinho.</p>
          <BrandDots />
          <Field>
            <Label>Outra cor</Label>
            <BrandPicker />
          </Field>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function MobileNav({ path }: { path: string | undefined }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="header__menu">
      <IconButton
        size="sm"
        label="Abrir o menu"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
      >
        <MenuIcon />
      </IconButton>
      <Drawer open={isOpen} onClose={() => setIsOpen(false)} side="start" size="sm">
        <DrawerHeader>
          <DrawerTitle>Documentação</DrawerTitle>
          <DrawerClose label="Fechar">
            <X />
          </DrawerClose>
        </DrawerHeader>
        <DrawerBody>
          <SiteNav path={path} label="Documentação, no menu" />
        </DrawerBody>
      </Drawer>
    </div>
  );
}
