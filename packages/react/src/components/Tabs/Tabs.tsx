'use client';

import { createContext, useContext, useId, useMemo, useState } from 'react';
import type { ComponentPropsWithRef, KeyboardEvent } from 'react';
import { cx } from '../../utils/cx.js';
import './Tabs.css';

interface TabsContextValue {
  id: string;
  selected: string;
  select: (value: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(component: string): TabsContextValue {
  const context = useContext(TabsContext);
  if (!context) throw new Error(`${component} must be inside a Tabs.`);
  return context;
}

/** `aria-controls` separates ids by spaces, so the value is encoded. */
const partId = (id: string, part: 'tab' | 'panel', value: string) =>
  `${id}-${part}-${encodeURIComponent(value)}`;

/** There is always a selected tab: without it, the keyboard would have no way into the list. */
type TabsSelection =
  | {
      /** Selected tab (controlled). */
      value: string;
      defaultValue?: never;
    }
  | {
      value?: never;
      /** Initially selected tab (uncontrolled). */
      defaultValue: string;
    };

export type TabsProps = Omit<ComponentPropsWithRef<'div'>, 'defaultValue'> &
  TabsSelection & {
    onValueChange?: (value: string) => void;
  };

/**
 * Switches between contents of the same level, one at a time. To change the page or the URL, use links.
 *
 * The Tab key enters the selected tab and goes on to the content; arrows, Home and End switch tabs.
 *
 * ```tsx
 * <Tabs defaultValue="general">
 *   <TabList aria-label="Settings">
 *     <Tab value="general">General</Tab>
 *     <Tab value="team">Team</Tab>
 *   </TabList>
 *   <TabPanel value="general">…</TabPanel>
 *   <TabPanel value="team">…</TabPanel>
 * </Tabs>
 * ```
 */
export function Tabs({ value, defaultValue, onValueChange, className, ...props }: TabsProps) {
  const id = `azio-tabs-${useId()}`;
  const [internal, setInternal] = useState(defaultValue);
  const selected = (value ?? internal)!;

  const context = useMemo<TabsContextValue>(
    () => ({
      id,
      selected,
      select: (next) => {
        if (next === selected) return;
        setInternal(next);
        onValueChange?.(next);
      },
    }),
    [id, selected, onValueChange],
  );

  return (
    <TabsContext value={context}>
      <div {...props} className={cx('azio-tabs', className)} />
    </TabsContext>
  );
}

/** Target tab of the key, or `undefined` if the key does not navigate. */
function tabForKey({ key, currentTarget, target }: KeyboardEvent<HTMLElement>) {
  const tabs = Array.from(
    currentTarget.querySelectorAll<HTMLElement>('[role="tab"]:not(:disabled)'),
  );
  const index = tabs.indexOf(target as HTMLElement);
  if (index === -1) return undefined;

  const forward = getComputedStyle(currentTarget).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  switch (key) {
    case 'Home':
      return tabs[0];
    case 'End':
      return tabs.at(-1);
    case 'ArrowLeft':
    case 'ArrowRight':
      return tabs.at((index + (key === forward ? 1 : -1)) % tabs.length);
    default:
      return undefined;
  }
}

export type TabListVariant = 'line' | 'pill';

export interface TabListProps extends ComponentPropsWithRef<'div'> {
  /**
   * - `line` (default): a line under the selected tab. For the sections of a page.
   * - `pill`: a compact group, only as wide as its tabs. For switching views inside a card or toolbar.
   */
  variant?: TabListVariant;
}

/** List of tabs. Name it with `aria-label` or `aria-labelledby`. */
export function TabList({ variant = 'line', className, onKeyDown, ...props }: TabListProps) {
  return (
    <div
      {...props}
      role="tablist"
      // Firefox puts every scrolling area in the Tab order; here, only the selected tab should be in it.
      tabIndex={-1}
      className={cx('azio-tab-list', className)}
      data-variant={variant}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        // With a modifier, the key belongs to the browser: Alt+← goes back a page.
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        const tab = tabForKey(event);
        if (!tab) return;
        event.preventDefault();
        tab.focus();
        tab.click();
        // For when the tabs do not fit the width. jsdom has no `scrollIntoView`.
        tab.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      }}
    />
  );
}

export interface TabProps extends Omit<ComponentPropsWithRef<'button'>, 'value' | 'type'> {
  /** Links the tab to the `TabPanel` with the same value. */
  value: string;
}

export function Tab({ value, className, onClick, ...props }: TabProps) {
  const { id, selected, select } = useTabsContext('Tab');
  const isSelected = selected === value;

  return (
    <button
      {...props}
      type="button"
      role="tab"
      id={partId(id, 'tab', value)}
      aria-selected={isSelected}
      aria-controls={isSelected ? partId(id, 'panel', value) : undefined}
      tabIndex={isSelected ? 0 : -1}
      className={cx('azio-tab', className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) select(value);
      }}
    />
  );
}

export interface TabPanelProps extends ComponentPropsWithRef<'div'> {
  value: string;
  /**
   * The panel gets focus so that keyboard users can reach text-only content. If it starts with a field
   * or button, pass `-1`.
   */
  tabIndex?: number;
}

/** Content of a tab. It stays mounted while hidden: what was typed in it is not lost. */
export function TabPanel({ value, tabIndex = 0, className, ...props }: TabPanelProps) {
  const { id, selected } = useTabsContext('TabPanel');

  return (
    <div
      {...props}
      role="tabpanel"
      id={partId(id, 'panel', value)}
      aria-labelledby={partId(id, 'tab', value)}
      hidden={selected !== value}
      tabIndex={tabIndex}
      className={cx('azio-tab-panel', className)}
    />
  );
}
