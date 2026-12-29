'use client';

import { memo, useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import { normalizeText } from '../../utils/normalizeText.js';
import { Dialog } from '../Dialog/index.js';
import type { DialogProps } from '../Dialog/index.js';
import { Kbd } from '../Kbd/index.js';
import '../../styles/visually-hidden.css';
import './CommandPalette.css';

export interface CommandItem {
  id: string;
  label: string;
  /** Second line, or where the item is. */
  description?: string;
  icon?: ReactNode;
  /** Keys that do the same outside the palette. Only shown: the application listens to them. */
  shortcut?: string;
  /** Other words that find it. */
  keywords?: readonly string[];
  /** Chosen with Enter or a click. The palette closes before. */
  onSelect: () => void;
}

export interface CommandGroup {
  id: string;
  label: string;
  items: readonly CommandItem[];
}

export interface CommandPaletteProps extends Omit<
  DialogProps,
  'open' | 'onClose' | 'size' | 'closedby' | 'children' | 'aria-label'
> {
  open: boolean;
  /** Called to open, with the keyboard shortcut, and to close. */
  onOpenChange: (open: boolean) => void;
  groups: readonly CommandGroup[];
  /** Accessible name of the palette and of its field. */
  label: string;
  placeholder?: string;
  /** Shown and announced when nothing matches. */
  emptyMessage: string;
  /** Announced while typing, such as "3 results". */
  resultsMessage: (count: number) => string;
  /**
   * What was typed. With it, `groups` are taken as they come: search on the server, for example, and
   * pass the results.
   */
  onQueryChange?: (query: string) => void;
  /** Opens and closes with ⌘K or Ctrl+K anywhere on the page. */
  hotkey?: boolean;
  /** Under the results, usually the keys that work there. */
  footer?: ReactNode;
}

/** Every word typed has to be somewhere in the item. */
function matches(item: CommandItem, words: string[]) {
  const text = normalizeText([item.label, item.description, ...(item.keywords ?? [])].join(' '));
  return words.every((word) => text.includes(word));
}

type SearchProps = Pick<
  CommandPaletteProps,
  | 'open'
  | 'onOpenChange'
  | 'groups'
  | 'label'
  | 'placeholder'
  | 'emptyMessage'
  | 'resultsMessage'
  | 'onQueryChange'
>;

/**
 * The field and the results. The palette stays in the page while closed, usually at the root of the
 * application: without this `memo`, each render there would go through all the items again. It also
 * keeps the results as they are during the exit.
 */
const Search = memo(
  function Search({
    open,
    onOpenChange,
    groups,
    label,
    placeholder,
    emptyMessage,
    resultsMessage,
    onQueryChange,
  }: SearchProps) {
    const id = useId();
    const listRef = useRef<HTMLDivElement>(null);
    const [query, setQuery] = useState('');
    const [activeId, setActiveId] = useState<string | null>(null);

    // Only on the first render: after that, it is closed without rendering.
    if (!open) return null;

    const isFiltering = onQueryChange === undefined && query.trim() !== '';
    const words = normalizeText(query).split(/\s+/);
    const visible = groups
      .map((group) => ({
        ...group,
        options: group.items
          .filter((item) => !isFiltering || matches(item, words))
          // The same item may be in two groups.
          .map((item) => ({ item, id: `azio-command-${id}-${group.id}-${item.id}` })),
      }))
      .filter((group) => group.options.length > 0);
    const options = visible.flatMap((group) => group.options);
    const listId = `azio-command-${id}-list`;

    // The first one when the active one is no longer among the results.
    const activeIndex = Math.max(
      0,
      options.findIndex((option) => option.id === activeId),
    );
    const active = options[activeIndex];

    const moveTo = (index: number) => {
      const next = options.at(index % options.length);
      if (!next) return;
      setActiveId(next.id);
      document.getElementById(next.id)?.scrollIntoView?.({ block: 'nearest' });
    };

    const choose = (item: CommandItem) => {
      onOpenChange(false);
      item.onSelect();
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      // Enter and the arrows belong to the composition of accents and ideograms.
      if (event.nativeEvent.isComposing) return;
      if (event.key === 'ArrowDown') moveTo(activeIndex + 1);
      else if (event.key === 'ArrowUp') moveTo(activeIndex - 1);
      else if (event.key === 'Enter') {
        if (active) choose(active.item);
      } else return;
      event.preventDefault();
    };

    return (
      <>
        <div className="azio-command-palette__search">
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          >
            <circle cx="8" cy="8" r="5.25" />
            <path d="M12 12l3.5 3.5" />
          </svg>
          <input
            className="azio-command-palette__input"
            role="combobox"
            aria-label={label}
            aria-autocomplete="list"
            aria-expanded={options.length > 0}
            aria-controls={options.length > 0 ? listId : undefined}
            aria-activedescendant={active?.id}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="go"
            placeholder={placeholder}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveId(null);
              listRef.current?.scrollTo?.({ top: 0 });
              onQueryChange?.(event.target.value);
            }}
            onKeyDown={handleKeyDown}
          />
        </div>
        {options.length > 0 ? (
          <div
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={label}
            // The focus stays on the field; the list only scrolls.
            tabIndex={-1}
            className="azio-command-palette__list"
          >
            {visible.map((group) => (
              <div
                key={group.id}
                role="group"
                aria-labelledby={`azio-command-${id}-${group.id}`}
                className="azio-command-palette__group"
              >
                <div
                  id={`azio-command-${id}-${group.id}`}
                  role="presentation"
                  className="azio-command-palette__group-label"
                >
                  {group.label}
                </div>
                {group.options.map((option) => (
                  // The keyboard goes through the field: see `aria-activedescendant`.
                  // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
                  <div
                    key={option.id}
                    id={option.id}
                    role="option"
                    aria-selected={option === active}
                    className="azio-command-palette__option"
                    onPointerMove={() => {
                      if (option !== active) setActiveId(option.id);
                    }}
                    // Does not take the focus from the field.
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => choose(option.item)}
                  >
                    {option.item.icon && (
                      <span aria-hidden="true" className="azio-command-palette__icon">
                        {option.item.icon}
                      </span>
                    )}
                    <span className="azio-command-palette__text">
                      <span>{option.item.label}</span>{' '}
                      {option.item.description && (
                        <span className="azio-command-palette__description">
                          {option.item.description}
                        </span>
                      )}
                    </span>
                    {option.item.shortcut && <Kbd>{option.item.shortcut}</Kbd>}
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <p aria-hidden="true" className="azio-command-palette__empty">
            {emptyMessage}
          </p>
        )}
        <div role="status" className="azio-visually-hidden">
          {query.trim() !== '' &&
            (options.length > 0 ? resultsMessage(options.length) : emptyMessage)}
        </div>
      </>
    );
  },
  (_, next) => !next.open,
);

/**
 * Finds a page or an action by typing, from anywhere. The arrows go through the results and Enter
 * chooses. It is a shortcut: everything in it must also be reachable without it.
 *
 * ```tsx
 * <CommandPalette
 *   open={open}
 *   onOpenChange={setOpen}
 *   label="Search"
 *   emptyMessage="Nothing found."
 *   resultsMessage={(count) => `${count} results`}
 *   groups={[{ id: 'pages', label: 'Pages', items: [{ id: 'home', label: 'Home', onSelect: goHome }] }]}
 * />
 * ```
 */
export function CommandPalette({
  open,
  onOpenChange,
  groups,
  label,
  placeholder,
  emptyMessage,
  resultsMessage,
  onQueryChange,
  hotkey = true,
  footer,
  className,
  ...props
}: CommandPaletteProps) {
  // Each opening starts clean. Not on close: the results would change during the exit.
  const [wasOpen, setWasOpen] = useState(open);
  const [openings, setOpenings] = useState(0);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setOpenings(openings + 1);
  }

  useEffect(() => {
    if (!hotkey) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return;
      if (event.altKey || event.shiftKey || event.defaultPrevented) return;
      event.preventDefault();
      if (!event.repeat) onOpenChange(!open);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [hotkey, open, onOpenChange]);

  return (
    <Dialog
      {...props}
      open={open}
      onClose={() => onOpenChange(false)}
      closedby="any"
      aria-label={label}
      className={cx('azio-command-palette', className)}
    >
      <Search
        key={openings}
        open={open}
        onOpenChange={onOpenChange}
        groups={groups}
        label={label}
        placeholder={placeholder}
        emptyMessage={emptyMessage}
        resultsMessage={resultsMessage}
        onQueryChange={onQueryChange}
      />
      {footer && <div className="azio-command-palette__footer">{footer}</div>}
    </Dialog>
  );
}
