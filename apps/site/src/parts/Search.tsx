import { Button, CommandPalette, Kbd } from '@azio-ui/react';
import { BookOpen, Component, Search as SearchIcon } from 'lucide-react';
import { useState } from 'react';
import { componentGroups, slugOf } from '../content.ts';
import { guides } from '../routes.tsx';
import { url } from '../url.ts';

const go = (path: string) => () => location.assign(url(path));

const groups = [
  {
    id: 'guias',
    label: 'Guias',
    items: guides.map(({ slug, title, summary }) => ({
      id: slug,
      label: title,
      description: summary,
      icon: <BookOpen />,
      onSelect: go(`/guias/${slug}/`),
    })),
  },
  ...componentGroups.map(({ label, items }) => ({
    id: label,
    label,
    items: items.map(({ name, summary }) => ({
      id: name,
      label: name,
      description: summary,
      icon: <Component />,
      // `date picker` finds `DatePicker` too.
      keywords: [slugOf(name).replaceAll('-', ' ')],
      onSelect: go(`/componentes/${slugOf(name)}/`),
    })),
  })),
];

export function Search() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        className="search"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
      >
        <SearchIcon />
        <span className="search__text">Buscar</span>
        <Kbd aria-hidden="true">⌘K</Kbd>
      </Button>
      <CommandPalette
        open={isOpen}
        onOpenChange={setIsOpen}
        hotkey
        groups={groups}
        label="Buscar na documentação"
        placeholder="Componente ou guia"
        emptyMessage="Nada encontrado. Tente o nome em inglês, como “button”."
        resultsMessage={(count) => (count === 1 ? '1 resultado' : `${count} resultados`)}
      />
    </>
  );
}
