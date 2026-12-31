'use client';

import { memo, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import type { ComponentPropsWithRef, KeyboardEvent, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import { hasWords, normalizeText, searchWords } from '../../utils/normalizeText.js';
import { trackPosition } from '../../utils/trackPosition.js';
import { warn } from '../../utils/warn.js';
import { useFieldControl } from '../Field/useFieldControl.js';
import { IconButton } from '../IconButton/index.js';
import { Input } from '../Input/index.js';
import type { InputProps } from '../Input/index.js';
import { Spinner } from '../Spinner/index.js';
import '../../styles/floating.css';
import '../../styles/raised.css';
import '../../styles/text-control.css';
import '../../styles/visually-hidden.css';
import './Combobox.css';

export interface ComboboxOption {
  /** Unique, and not empty: `''` means that nothing is chosen. */
  value: string;
  label: string;
  /** Second line, which also finds the option. */
  description?: string;
  icon?: ReactNode;
  /** Other words that find it. */
  keywords?: readonly string[];
  /** Cannot be chosen, but is still found and read as unavailable. */
  disabled?: boolean;
}

export interface ComboboxGroup {
  label: string;
  options: readonly ComboboxOption[];
}

interface ComboboxBaseProps extends Omit<
  InputProps,
  'type' | 'value' | 'defaultValue' | 'onChange' | 'list' | 'role' | 'multiple'
> {
  /** Options, or groups of options. */
  options: readonly (ComboboxOption | ComboboxGroup)[];
  /**
   * What was typed, and `''` when the list closes. With it, `options` are taken as they come: search
   * on the server, for example, and pass the results. The option that starts chosen has to be among
   * the first ones: without its name, its `value` shows.
   */
  onQueryChange?: (query: string) => void;
  /** Shown and announced when there are no options. */
  emptyMessage: string;
  /** Announced while typing, such as "3 results". */
  resultsMessage: (count: number) => string;
  /**
   * Shown and announced while a search is in progress, such as "Searching". Pass it only during the
   * search, from the moment something is typed: until it ends, Enter does not choose an old result.
   */
  loadingMessage?: string | undefined;
  /** Name of the button that undoes the choice, or all of them. Without it, there is no button. */
  clearLabel?: string;
  /**
   * Text of the item that creates what was typed, such as `Create "Natal"`. It shows at the end of the
   * list, with `onCreate`, unless an option already has that name.
   */
  createLabel?: (text: string) => string;
  /**
   * Called with what was typed, on Enter or a click. Add the new option to `options` and choose it in
   * `value`, right away or after a dialog that asks for the rest.
   */
  onCreate?: (text: string) => void;
}

export interface ComboboxSingleProps extends ComboboxBaseProps {
  multiple?: false;
  /** The chosen option (controlled). `''` for none. */
  value?: string;
  /** Initial option (uncontrolled). */
  defaultValue?: string;
  /** Called when an option is chosen, and with `''` when the choice is undone. */
  onValueChange?: (value: string) => void;
  removeLabel?: never;
  chosenMessage?: never;
  max?: never;
  maxMessage?: never;
  selectAllLabel?: never;
}

export interface ComboboxMultipleProps extends ComboboxBaseProps {
  /** More than one option. The chosen ones show in the field, and the list stays open. */
  multiple: true;
  /** The chosen options (controlled), in the order they show. */
  value?: readonly string[];
  /** Initial options (uncontrolled). */
  defaultValue?: readonly string[];
  /** Called with all the chosen options when one is added or removed. */
  onValueChange?: (value: string[]) => void;
  /** Name of the button that removes an option, such as "Remove Recife". */
  removeLabel: (label: string) => string;
  /** Announced when an option is added or removed, such as "2 cities chosen". */
  chosenMessage: (count: number) => string;
  /** The most that can be chosen. After that, the other options are unavailable until one is removed. */
  max?: number;
  /** Shown and announced when `max` is reached, such as "You can choose up to 3 cities." */
  maxMessage?: string;
  /**
   * Text of the first item, which chooses all the options in the list, or removes them if they are all
   * chosen. During a search, it is only about the results: `count` is how many. Not with `max`.
   */
  selectAllLabel?: (count: number) => string;
}

export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps;

const toValues = (value: string | readonly string[] | undefined): readonly string[] =>
  typeof value === 'string' ? (value ? [value] : []) : [...new Set(value)];

const findOption = (options: readonly ComboboxOption[], value: string) =>
  options.find((option) => option.value === value);

interface Item {
  option: ComboboxOption;
  id: string;
  /** An action among the options: the keyboard and the screen reader get to it in the same way. */
  action?: 'all' | 'create';
}

/** `value` of an action: no option has it. */
const toAction = (action: 'all' | 'create', id: string, option: Omit<ComboboxOption, 'value'>) => ({
  id: `${id}-${action}`,
  label: undefined,
  items: [{ id: `${id}-${action}-option`, action, option: { ...option, value: `\0${action}` } }],
});

/** The same name, whatever the capital letters. Accents count: "Avó" is not "Avô". */
const toName = (text: string) => text.trim().normalize().toLowerCase();

interface Section {
  id: string;
  label: string | undefined;
  items: Item[];
}

function toSections(options: ComboboxProps['options'], id: string): Section[] {
  const sections: Section[] = [];
  let count = 0;
  const toItem = (option: ComboboxOption) => ({ option, id: `${id}-${count++}` });
  for (const entry of options) {
    if ('options' in entry) {
      sections.push({
        id: `${id}-group-${sections.length}`,
        label: entry.label,
        items: entry.options.map(toItem),
      });
    } else {
      // Options in a row, without a group, stay together.
      let last = sections.at(-1);
      if (!last || last.label !== undefined) {
        last = { id: `${id}-group-${sections.length}`, label: undefined, items: [] };
        sections.push(last);
      }
      last.items.push(toItem(entry));
    }
  }
  return sections;
}

interface ResultsProps {
  open: boolean;
  listId: string;
  inputId: string;
  sections: Section[];
  message: string | undefined;
  isLoading: boolean;
  activeId: string | undefined;
  multiple: boolean;
  values: readonly string[];
  isFull: boolean;
  isAllChosen: boolean;
  onHover: (item: Item) => void;
  onChoose: (item: Item) => void;
}

/** What is in the open list. While it closes, it stays as it was, instead of showing every option. */
const Results = memo(
  function Results({
    open,
    listId,
    inputId,
    sections,
    message,
    isLoading,
    activeId,
    multiple,
    values,
    isFull,
    isAllChosen,
    onHover,
    onChoose,
  }: ResultsProps) {
    // Only on the first render: after that, it is closed without rendering.
    if (!open) return null;

    // One listener for the list, so that each option only renders when it changes.
    const itemOf = (target: EventTarget) => {
      const id = (target as Element).closest('[role="option"]')?.id;
      return sections.flatMap((section) => section.items).find((item) => item.id === id);
    };

    return (
      <>
        {sections.length > 0 && (
          // The keyboard goes through the field: see `aria-activedescendant`.
          // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
          <div
            id={listId}
            role="listbox"
            aria-multiselectable={multiple || undefined}
            // The same name as the field.
            aria-labelledby={inputId}
            className="azio-combobox__list"
            onPointerMove={(event) => {
              const item = itemOf(event.target);
              if (item && item.id !== activeId) onHover(item);
            }}
            onClick={(event) => {
              const item = itemOf(event.target);
              if (item) onChoose(item);
            }}
          >
            {sections.map((section) => {
              const options = section.items.map(({ option, id, action }) => {
                const isChosen = action
                  ? action === 'all' && isAllChosen
                  : values.includes(option.value);
                return (
                  <Option
                    key={id}
                    id={id}
                    option={option}
                    action={action}
                    isActive={id === activeId}
                    isChosen={isChosen}
                    isDisabled={option.disabled || (isFull && !isChosen)}
                  />
                );
              });
              return section.label === undefined ? (
                options
              ) : (
                <div key={section.id} role="group" aria-labelledby={section.id}>
                  <div id={section.id} role="presentation" className="azio-combobox__group-label">
                    {section.label}
                  </div>
                  {options}
                </div>
              );
            })}
          </div>
        )}
        {message !== undefined && (
          // Announced by the `status` of the field.
          <p aria-hidden="true" className="azio-combobox__message">
            {isLoading && <Spinner />}
            {message}
          </p>
        )}
      </>
    );
  },
  (_, next) => !next.open,
);

interface OptionProps {
  id: string;
  option: ComboboxOption;
  action: Item['action'];
  isActive: boolean;
  isChosen: boolean;
  isDisabled: boolean;
}

const Option = memo(function Option({
  id,
  option,
  action,
  isActive,
  isChosen,
  isDisabled,
}: OptionProps) {
  return (
    <div
      id={id}
      role="option"
      aria-selected={isChosen}
      aria-disabled={isDisabled || undefined}
      data-active={isActive || undefined}
      data-action={action}
      className="azio-combobox__option"
    >
      {option.icon && (
        <span aria-hidden="true" className="azio-combobox__icon">
          {option.icon}
        </span>
      )}
      <span className="azio-combobox__text">
        <span>{option.label}</span>{' '}
        {option.description && (
          <span className="azio-combobox__description">{option.description}</span>
        )}
      </span>
    </div>
  );
});

function Icon({ size, path }: { size: number; path: string }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path d={path} />
    </svg>
  );
}

const cross = 'M4 4l8 8M12 4l-8 8';
const plus = 'M8 3v10M3 8h10';

interface ChosenFieldProps extends Omit<ComponentPropsWithRef<'input'>, 'size'> {
  size: InputProps['size'];
  invalid?: boolean | undefined;
  chosen: readonly ComboboxOption[];
  removeLabel: ((label: string) => string) | undefined;
  onRemove: (value: string) => void;
  onOpen: () => void;
}

/** The field of `multiple`: a box that looks like an `Input`, with the chosen options and the text. */
function ChosenField({
  size = 'md',
  chosen,
  removeLabel,
  onRemove,
  onOpen,
  placeholder,
  className,
  ...props
}: ChosenFieldProps) {
  const control = useFieldControl(props);
  const chosenId = `${control.id}-chosen`;
  const isEmpty = chosen.length === 0;

  return (
    // For the pointer: beside the text is also the field.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div
      className="azio-text-control azio-text-box azio-combobox__box"
      data-size={size}
      // Tells the tools that check contrast that the names are part of a disabled field.
      aria-disabled={control.disabled || undefined}
      onMouseDown={(event) => {
        // Keeps the focus where it is.
        if (!(event.target instanceof HTMLInputElement)) event.preventDefault();
      }}
      onClick={(event) => {
        if (!(event.target as Element).closest('input, button')) onOpen();
      }}
    >
      {!isEmpty && (
        // Without the explicit role, Safari does not treat a list without markers as a list.
        // eslint-disable-next-line jsx-a11y/no-redundant-roles
        <ul role="list" className="azio-combobox__chosen">
          {chosen.map(({ value, label }) => (
            <li key={value} className="azio-combobox__chip">
              <span className="azio-combobox__chip-text">{label}</span>
              {!control.disabled && !props.readOnly && (
                // One stop for Tab: the keyboard has Backspace and the list.
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={removeLabel?.(label)}
                  className="azio-combobox__remove"
                  onClick={(event) => {
                    // A screen reader moves the focus to the button, which is about to leave.
                    if (document.activeElement === event.currentTarget) onOpen();
                    onRemove(value);
                  }}
                >
                  <Icon size={12} path={cross} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <input
        {...control}
        type="text"
        // The text is only the search: what has to be there is a chosen option.
        required={control.required && isEmpty}
        aria-required={control.required || undefined}
        aria-describedby={cx(!isEmpty && chosenId, control['aria-describedby']) || undefined}
        placeholder={isEmpty ? placeholder : undefined}
        className={cx('azio-text-box__input azio-combobox__input', className)}
      />
      {!isEmpty && (
        <span hidden id={chosenId}>
          {chosen.map(({ label }) => label).join(', ')}
        </span>
      )}
    </div>
  );
}

/**
 * Field to choose from a long list by typing part of the name. It only accepts what is in
 * the list. It needs an accessible name: use it inside a `Field` with a `Label`, or pass `aria-label`.
 *
 * With a short list that everybody knows, prefer `Select`, which opens the picker of the phone; with up
 * to five options, `RadioGroup`. To go to a page or run an action, use `CommandPalette`.
 *
 * Enter and Tab choose the highlighted option. On leaving in any other way, the text goes back to the
 * chosen one. In a form, `name` sends the `value`.
 *
 * With `multiple`, the value is a list. Choosing again removes the option, and so do its button and, with
 * nothing typed, Backspace. In a form, there is one `name` for each option, as in `<select multiple>`.
 * `max` limits how many, and `selectAllLabel` adds an item that chooses all of them.
 *
 * With `createLabel` and `onCreate`, what is not in the list can be created from the field.
 *
 * `className` and `style` go to the container, which sets the width; the rest, to the `<input>`.
 *
 * ```tsx
 * <Field>
 *   <Label>City</Label>
 *   <Combobox
 *     name="city"
 *     options={[{ value: 'fln', label: 'Florianópolis' }, { value: 'sao', label: 'São Paulo' }]}
 *     emptyMessage="No city found."
 *     resultsMessage={(count) => `${count} cities`}
 *     clearLabel="Clear the city"
 *   />
 * </Field>
 * ```
 */
export function Combobox({
  options,
  multiple = false,
  value: controlled,
  defaultValue,
  onValueChange,
  onQueryChange,
  emptyMessage,
  resultsMessage,
  loadingMessage,
  clearLabel,
  removeLabel,
  chosenMessage,
  max,
  maxMessage,
  selectAllLabel,
  createLabel,
  onCreate,
  name,
  className,
  style,
  ref,
  onClick,
  onKeyDown,
  onBlur,
  ...props
}: ComboboxProps) {
  const generatedId = `azio-combobox-${useId()}`;
  const field = useFieldControl({ id: props.id, disabled: props.disabled });
  const inputId = field.id ?? generatedId;
  const listId = `${generatedId}-list`;
  const blocked = field.disabled || props.readOnly;

  const inputRef = useRef<HTMLInputElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => inputRef.current!, []);

  const [internal, setInternal] = useState(() => toValues(defaultValue));
  const values = controlled === undefined ? internal : toValues(controlled);
  const [open, setOpen] = useState(false);
  // It can no longer be changed.
  if (open && blocked) setOpen(false);
  // `null` until something is typed: the field shows the chosen option, and the list, everything.
  const [query, setQuery] = useState<string | null>(null);
  const [activeValue, setActiveValue] = useState<string | null>(null);
  // The pointer only passing over an option is not a choice for Tab to confirm.
  const isPointerRef = useRef(false);

  const isSearching = query !== null && query.trim() !== '';
  const words = searchWords(query ?? '');
  const isVisible = ({ option }: Item) =>
    !isSearching ||
    onQueryChange !== undefined ||
    hasWords([option.label, option.description, ...(option.keywords ?? [])], words);

  const all = toSections(options, generatedId);
  const found = all
    .map((section) => ({ ...section, items: section.items.filter(isVisible) }))
    .filter((section) => section.items.length > 0);

  // A chosen option may leave the list during a search on the server: its name stays.
  const listed = all.flatMap((section) => section.items).map((item) => item.option);
  const [known, setKnown] = useState(() =>
    listed.filter((option) => values.includes(option.value)),
  );
  const chosen = values.map(
    (value) => findOption(listed, value) ?? findOption(known, value) ?? { value, label: value },
  );
  if (chosen.some(({ value, label }) => findOption(known, value)?.label !== label))
    setKnown(chosen);

  // One value too many, from the application, stays: only what would add another is unavailable.
  const isFull = max !== undefined && values.length >= max;
  const isAvailable = ({ disabled, value }: ComboboxOption) =>
    !disabled && (!isFull || values.includes(value));

  const results = found.flatMap((section) => section.items);
  const selectable = results.map((item) => item.option).filter((option) => !option.disabled);
  const isAllChosen = selectable.every((option) => values.includes(option.value));

  // Neither is about the results of an old search.
  const sections: Section[] = [...found];
  if (selectAllLabel && max === undefined && !loadingMessage && selectable.length > 1)
    sections.unshift(toAction('all', generatedId, { label: selectAllLabel(selectable.length) }));
  const typed = query?.trim() ?? '';
  const isNew = ![...listed, ...chosen].some(({ label }) => toName(label) === toName(typed));
  if (createLabel && onCreate && typed && isNew && !isFull && !loadingMessage)
    sections.push(
      toAction('create', generatedId, {
        label: createLabel(typed),
        icon: <Icon size={16} path={plus} />,
      }),
    );
  const items = sections.flatMap((section) => section.items);

  // Without a choice of the person, the first result. Not from an old search, and never all of them.
  const active =
    items.find((item) => item.option.value === activeValue) ??
    (isSearching && !loadingMessage
      ? items.find((item) => item.action !== 'all' && isAvailable(item.option))
      : undefined);

  const openList = () => {
    // Also disabled by a common `<fieldset>`, which only the browser knows about.
    if (blocked || open || inputRef.current?.matches(':disabled')) return;
    setOpen(true);
    setActiveValue((!multiple && values[0]) || null);
    isPointerRef.current = false;
  };

  const clearQuery = () => {
    setQuery(null);
    if (query) onQueryChange?.('');
  };

  const hide = () => {
    setOpen(false);
    setActiveValue(null);
  };

  const close = () => {
    hide();
    clearQuery();
  };

  const change = (next: string[]) => {
    setInternal(next);
    // The type of the function goes with `multiple`.
    if (multiple) (onValueChange as ComboboxMultipleProps['onValueChange'])?.(next);
    else (onValueChange as ComboboxSingleProps['onValueChange'])?.(next[0] ?? '');
  };

  const remove = (value: string) => change(values.filter((other) => other !== value));

  const clear = () => {
    if (values.length > 0) change([]);
    close();
  };

  /** With `multiple`, also undoes the choice, and the list stays open for the next one. */
  const choose = (option: ComboboxOption) => {
    if (!isAvailable(option)) return;
    const isChosen = values.includes(option.value);
    setKnown([...chosen, option]);
    if (!isChosen) change(multiple ? [...values, option.value] : [option.value]);
    else if (multiple) remove(option.value);
    clearQuery();
    if (multiple) setActiveValue(option.value);
    else hide();
  };

  const run = ({ action, option }: Item) => {
    if (!action) return choose(option);
    clearQuery();
    if (action === 'create') {
      if (multiple) setActiveValue(null);
      else hide();
      onCreate?.(typed);
      return;
    }
    // After a search, everything is back, and the same item would be about more options.
    setActiveValue(isSearching ? null : option.value);
    setKnown([...chosen, ...selectable]);
    const others = selectable.map(({ value }) => value).filter((value) => !values.includes(value));
    if (others.length > 0) change([...values, ...others]);
    else change(values.filter((value) => !findOption(selectable, value)));
  };

  /** On leaving the field without choosing. */
  const leave = () => {
    if (query !== null && !isSearching && !multiple) return clear();
    const same = results.filter(
      ({ option }) => isAvailable(option) && normalizeText(option.label) === normalizeText(typed),
    );
    const match = isSearching && same.length === 1 ? same[0]!.option : undefined;
    if (match && !values.includes(match.value)) choose(match);
    else clearQuery();
    hide();
  };

  const moveTo = (item: Item | undefined) => {
    if (!item) return;
    isPointerRef.current = false;
    setActiveValue(item.option.value);
    document.getElementById(item.id)?.scrollIntoView?.({ block: 'nearest' });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // Enter and the arrows belong to the composition of accents and ideograms.
    if (event.nativeEvent.isComposing || blocked) return;
    const isArrow = event.key === 'ArrowDown' || event.key === 'ArrowUp';

    if (multiple && event.key === 'Backspace' && !query && values.length > 0) {
      // Held down to erase the text, it stops there.
      if (!event.repeat) change(values.slice(0, -1));
    } else if (isArrow && !open) {
      openList();
      if ((multiple || values.length === 0) && !event.altKey)
        setActiveValue(items.at(event.key === 'ArrowDown' ? 0 : -1)?.option.value ?? null);
    } else if (isArrow && event.altKey) {
      if (event.key === 'ArrowUp') close();
    } else if (isArrow) {
      const index = active ? items.indexOf(active) : -1;
      if (event.key === 'ArrowDown') moveTo(items[(index + 1) % items.length]);
      else moveTo(items.at(Math.max(index, 0) - 1));
    } else if (!open) {
      return;
    } else if (event.key === 'Enter') {
      // Also without a result: the form must not be sent with the text halfway.
      if (active) run(active);
      else if (query !== null && !isSearching && !multiple) clear();
    } else if (event.key === 'Escape') {
      close();
    } else if (event.key === 'Tab') {
      // With `multiple`, only what was typed: the highlighted one may have just been removed.
      const confirms = !multiple || (isSearching && !values.includes(active?.option.value ?? ''));
      // Nor an action: leaving the field should not create anything.
      if (active && !active.action && confirms && !isPointerRef.current) choose(active.option);
      return;
    } else {
      return;
    }
    event.preventDefault();
  };

  // `form.reset()`, and React after a form action, only know the inputs that hold their own value.
  const isControlled = controlled !== undefined;
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form || isControlled) return;
    const reset = () => {
      setInternal(toValues(defaultValue));
      setQuery(null);
    };
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [isControlled, defaultValue]);

  // With `multiple`, the box around the input.
  const getAnchor = () => inputRef.current!.closest<HTMLElement>('.azio-text-control')!;
  const count = values.length;

  useEffect(() => {
    if (!open) return;
    const anchor = getAnchor();
    const { top, bottom } = anchor.getBoundingClientRect();
    const { style } = popupRef.current!;
    style.setProperty('--_width', `${anchor.offsetWidth}px`);
    // The larger side, so that the list never covers what is being typed.
    style.setProperty('--_room', `${Math.max(top, window.innerHeight - bottom)}px`);
  }, [open, count]);

  useEffect(() => {
    const popup = popupRef.current;
    if (!open || !popup) return;
    popup.showPopover({ source: getAnchor() });
    return () => popup.hidePopover();
  }, [open]);

  // On opening, and when everything is back after choosing from a search.
  useEffect(() => {
    if (open && !isSearching)
      popupRef.current!.querySelector('[data-active]')?.scrollIntoView?.({ block: 'nearest' });
  }, [open, isSearching]);

  // Above the field, a list that gets shorter would move away from it. So would one below a field that
  // gets taller.
  const height = items.length;
  useEffect(() => {
    if (open) return trackPosition(popupRef.current!, getAnchor());
  }, [open, height, count]);

  const canClear = clearLabel !== undefined && count > 0 && !blocked;
  const limit = isFull ? maxMessage : undefined;
  const message = loadingMessage ?? (items.length > 0 ? limit : emptyMessage);

  const isSilent = max !== undefined && !maxMessage;
  const isLost = onCreate !== undefined && !isControlled;
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') {
      if (isSilent)
        warn('`max` of Combobox needs `maxMessage`, which says why the options are unavailable.');
      if (isLost)
        warn('`onCreate` of Combobox needs `value`: the application chooses what it creates.');
    }
  }, [isSilent, isLost]);

  const announce = () => {
    if (!open) return chosenMessage?.(count);
    if (loadingMessage) return loadingMessage;
    // Also when there is only the item that creates it, which is read as the highlighted one.
    if (results.length === 0) return emptyMessage;
    const main = isSearching ? resultsMessage(results.length) : chosenMessage?.(count);
    return [main, limit].filter(Boolean).join(' ');
  };

  const inputProps = {
    autoComplete: 'off',
    autoCapitalize: 'none',
    spellCheck: false,
    ...props,
    id: inputId,
    role: 'combobox',
    'aria-autocomplete': 'list',
    'aria-expanded': open && items.length > 0,
    'aria-controls': open && items.length > 0 ? listId : undefined,
    'aria-activedescendant': open ? active?.id : undefined,
    value: query ?? (multiple ? '' : (chosen[0]?.label ?? '')),
    onChange: (event) => {
      setQuery(event.target.value);
      openList();
      setActiveValue(null);
      isPointerRef.current = false;
      popupRef.current?.querySelector('[role="listbox"]')?.scrollTo?.({ top: 0 });
      onQueryChange?.(event.target.value);
    },
    onClick: (event) => {
      onClick?.(event);
      if (open || blocked) return;
      openList();
      // Typing replaces the choice instead of adding to its name.
      event.currentTarget.select();
    },
    onKeyDown: (event) => {
      onKeyDown?.(event);
      if (!event.defaultPrevented) handleKeyDown(event);
    },
    onBlur: (event) => {
      onBlur?.(event);
      leave();
    },
  } satisfies InputProps;

  return (
    <div
      className={cx('azio-combobox', className)}
      style={style}
      data-open={open || undefined}
      data-clearable={canClear || undefined}
    >
      {multiple ? (
        <ChosenField
          {...inputProps}
          ref={inputRef}
          size={props.size}
          chosen={chosen}
          removeLabel={removeLabel}
          onRemove={remove}
          onOpen={() => {
            inputRef.current?.focus();
            openList();
          }}
        />
      ) : (
        <Input {...inputProps} ref={inputRef} />
      )}
      {canClear ? (
        <IconButton
          size="sm"
          label={clearLabel}
          onClick={() => {
            clear();
            inputRef.current?.focus();
          }}
        >
          <Icon size={16} path={cross} />
        </IconButton>
      ) : (
        // Only for the pointer: the keyboard has the arrows, and the screen reader, the field.
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          disabled={blocked}
          className="azio-combobox__toggle"
          // Keeps the focus where it is.
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            inputRef.current?.focus();
            if (open) close();
            else openList();
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 6l4 4 4-4" />
          </svg>
        </button>
      )}
      {name &&
        (multiple ? values : [values[0] ?? '']).map((value) => (
          <input
            key={multiple ? value : name}
            type="hidden"
            name={name}
            form={props.form}
            disabled={field.disabled}
            value={value}
          />
        ))}
      {/* The listener only keeps the focus on the field, also when scrolling the list with the mouse. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div
        ref={popupRef}
        popover="manual"
        onMouseDown={(event) => event.preventDefault()}
        className="azio-floating azio-raised azio-combobox__popup"
        data-side="bottom"
        data-align="start"
      >
        <Results
          open={open}
          listId={listId}
          inputId={inputId}
          sections={sections}
          message={message}
          isLoading={loadingMessage !== undefined}
          activeId={active?.id}
          multiple={multiple}
          values={values}
          isFull={isFull}
          isAllChosen={isAllChosen}
          onHover={(item) => {
            isPointerRef.current = true;
            setActiveValue(item.option.value);
          }}
          onChoose={run}
        />
      </div>
      <div role="status" className="azio-visually-hidden">
        {announce()}
      </div>
    </div>
  );
}
