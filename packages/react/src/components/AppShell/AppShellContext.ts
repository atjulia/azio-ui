'use client';

import { createContext } from 'react';

export interface AppShellContextValue {
  /** Only the icons of the sidebar show. Never on small screens. */
  collapsed: boolean;
  /** The navigation is the bar at the bottom. Same width as in `AppShell.css`. */
  small: boolean;
  setCollapsed: (collapsed: boolean) => void;
  sidebarId: string;
  mainId: string;
}

export const AppShellContext = createContext<AppShellContextValue | null>(null);
