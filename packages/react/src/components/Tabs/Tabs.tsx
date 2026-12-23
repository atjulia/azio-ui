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
  if (!context) throw new Error(`${component} precisa estar dentro de um Tabs.`);
  return context;
}

/** `aria-controls` separa ids por espaço, então o valor é codificado. */
const partId = (id: string, part: 'tab' | 'panel', value: string) =>
  `${id}-${part}-${encodeURIComponent(value)}`;

/** Sempre há uma aba selecionada: sem ela, o teclado não teria por onde entrar na lista. */
type TabsSelection =
  | {
      /** Aba selecionada (controlado). */
      value: string;
      defaultValue?: never;
    }
  | {
      value?: never;
      /** Aba selecionada no início (não controlado). */
      defaultValue: string;
    };

export type TabsProps = Omit<ComponentPropsWithRef<'div'>, 'defaultValue'> &
  TabsSelection & {
    onValueChange?: (value: string) => void;
  };

/**
 * Alterna entre conteúdos do mesmo nível, um por vez. Para mudar de página ou de URL, use links.
 *
 * O Tab entra na aba selecionada e segue para o conteúdo; as setas, Home e End trocam de aba.
 *
 * ```tsx
 * <Tabs defaultValue="geral">
 *   <TabList aria-label="Configurações">
 *     <Tab value="geral">Geral</Tab>
 *     <Tab value="equipe">Equipe</Tab>
 *   </TabList>
 *   <TabPanel value="geral">…</TabPanel>
 *   <TabPanel value="equipe">…</TabPanel>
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

/** Aba de destino da tecla, ou `undefined` se a tecla não navega. */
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

export type TabListProps = ComponentPropsWithRef<'div'>;

/** Lista de abas. Dê um nome a ela com `aria-label` ou `aria-labelledby`. */
export function TabList({ className, onKeyDown, ...props }: TabListProps) {
  return (
    <div
      {...props}
      role="tablist"
      // O Firefox põe toda área que rola na ordem do Tab; aqui, só a aba selecionada deve estar.
      tabIndex={-1}
      className={cx('azio-tab-list', className)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        // Com modificador, a tecla é do navegador: Alt+← volta a página.
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        const tab = tabForKey(event);
        if (!tab) return;
        event.preventDefault();
        tab.focus();
        tab.click();
        // Quando as abas não cabem na largura. O jsdom não tem `scrollIntoView`.
        tab.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      }}
    />
  );
}

export interface TabProps extends Omit<ComponentPropsWithRef<'button'>, 'value' | 'type'> {
  /** Liga a aba ao `TabPanel` de mesmo valor. */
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
   * O painel recebe foco para quem usa teclado chegar a um conteúdo só de texto. Se ele começa com
   * um campo ou botão, passe `-1`.
   */
  tabIndex?: number;
}

/** Conteúdo de uma aba. Fica montado enquanto oculto: o que foi digitado nele não se perde. */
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
