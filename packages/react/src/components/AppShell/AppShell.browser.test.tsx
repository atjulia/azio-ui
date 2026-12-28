import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { axeViolations } from '../../../test/axe.js';
import { animationsSettled } from '../../../test/motion.js';
import { MenuItem } from '../Menu/index.js';
import { NavGroup, NavItem, NavSubmenu } from '../NavItem/index.js';
import { toast, Toaster } from '../Toast/index.js';
import { clearToasts } from '../Toast/toastStore.js';
import {
  AppShell,
  AppShellBrand,
  AppShellFooter,
  AppShellHeader,
  AppShellMain,
  AppShellNav,
  AppShellSidebar,
  AppShellToggle,
  AppShellUser,
} from './AppShell.js';

const icon = <svg aria-hidden="true" width="16" height="16" />;

function Example({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <AppShell skipLinkLabel="Skip to content" defaultCollapsed={collapsed}>
      <AppShellSidebar>
        <AppShellHeader>
          <span>Logo</span>
          <AppShellToggle label="Sidebar">{icon}</AppShellToggle>
        </AppShellHeader>
        <AppShellNav aria-label="Main">
          {['Home', 'Messages', 'Calendar', 'Reports', 'Settings'].map((name, i) => (
            <NavItem key={name} href={`#${name}`} icon={icon} current={i === 0} count={i || null}>
              {name}
            </NavItem>
          ))}
        </AppShellNav>
        <AppShellFooter>Account</AppShellFooter>
      </AppShellSidebar>
      <AppShellMain>
        {Array.from({ length: 30 }, (_, i) => (
          <p key={i}>
            <button>Action {i}</button>
          </p>
        ))}
      </AppShellMain>
    </AppShell>
  );
}

const box = (element: Element) => element.getBoundingClientRect();
const nav = () => screen.getByRole('navigation');
const main = () => screen.getByRole('main');
const noSidewaysScroll = () =>
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(innerWidth);

afterEach(async () => {
  window.scrollTo(0, 0);
  await page.viewport(800, 500);
});

describe('AppShell in the browser', () => {
  it('on a wide screen, the sidebar stays beside the page while it scrolls', () => {
    render(<Example />);
    const sidebar = document.querySelector('.azio-app-shell-sidebar')!;
    expect(box(main()).left).toBeCloseTo(box(sidebar).right, 0);
    window.scrollTo(0, 400);
    expect(box(sidebar).top).toBe(0);
    noSidewaysScroll();
  });

  it('collapsed, shows only icons, and the text in a tooltip', async () => {
    render(<Example collapsed />);
    await animationsSettled();
    expect(box(document.querySelector('.azio-app-shell-sidebar')!).width).toBe(64);
    const link = screen.getByRole('link', { name: 'Home' });
    const tooltip = document.getElementById(link.getAttribute('aria-labelledby')!)!;
    await userEvent.hover(link);
    await waitFor(() => expect(tooltip.matches(':popover-open')).toBe(true));
    expect(box(tooltip).left).toBeGreaterThanOrEqual(box(link).right);
    expect(await axeViolations(document.body, { contrast: true })).toEqual([]);
  });

  it.each([320, 767])('at %s px, the navigation is a bar at the bottom', async (width) => {
    await page.viewport(width, 600);
    render(<Example collapsed />);
    expect(box(nav()).bottom).toBeCloseTo(600, 0);
    expect(box(nav()).width).toBe(width);
    expect(box(screen.getByText('Account')).top).toBeLessThan(box(main()).top);
    expect(screen.queryByRole('button', { name: 'Sidebar' })).not.toBeInTheDocument();
    for (const link of nav().querySelectorAll('a')) {
      expect(box(link).height).toBeGreaterThanOrEqual(44);
      expect(link.scrollWidth).toBeLessThanOrEqual(link.clientWidth);
      // On a single line: no name broken in the middle.
      const text = link.querySelector('.azio-nav-item__text')!;
      expect(box(text).height).toBeLessThan(20);
    }
    noSidewaysScroll();
    expect(await axeViolations(document.body, { contrast: true })).toEqual([]);
  });

  it('what receives the focus is never behind the bar', async () => {
    await page.viewport(320, 600);
    render(<Example />);
    screen.getByRole('button', { name: 'Action 0' }).focus();
    for (let i = 1; i < 30; i++) {
      await userEvent.keyboard('{Tab}');
      const button = screen.getByRole('button', { name: `Action ${i}` });
      button.focus();
      expect(box(button).bottom).toBeLessThanOrEqual(box(nav()).top);
    }
  });

  it('toasts appear above the bar', async () => {
    await page.viewport(320, 600);
    render(
      <>
        <Example />
        <Toaster label="Notifications" closeLabel="Close" />
      </>,
    );
    act(() => void toast('Saved.'));
    await animationsSettled();
    const [card] = document.querySelectorAll('.azio-toaster__list > *');
    expect(box(card!).bottom).toBeLessThanOrEqual(box(nav()).top);
    act(clearToasts);
  });

  describe('with submenus and the account', () => {
    function Rich({ collapsed = false }: { collapsed?: boolean }) {
      return (
        <AppShell skipLinkLabel="Skip to content" defaultCollapsed={collapsed}>
          <AppShellSidebar>
            <AppShellHeader>
              <AppShellBrand logo={icon} description="Free plan">
                Acme
              </AppShellBrand>
              <AppShellToggle label="Sidebar">{icon}</AppShellToggle>
            </AppShellHeader>
            <AppShellNav aria-label="Main">
              <NavGroup label="Work">
                <NavSubmenu icon={icon} label="Projects">
                  <NavItem href="#site" current>
                    Website
                  </NavItem>
                  <NavItem href="#app" count={2}>
                    App
                  </NavItem>
                </NavSubmenu>
                <NavItem href="#calendar" icon={icon}>
                  Calendar
                </NavItem>
              </NavGroup>
            </AppShellNav>
            <AppShellFooter>
              <AppShellUser name="Ana Souza" description="ana@example.com">
                <MenuItem>Sign out</MenuItem>
              </AppShellUser>
            </AppShellFooter>
          </AppShellSidebar>
          <AppShellMain>Page</AppShellMain>
        </AppShell>
      );
    }

    const projects = () => screen.getByRole('button', { name: 'Projects' });
    const website = () => screen.queryByRole('link', { name: 'Website' });

    it('opens the items below, out of reach while closed', async () => {
      render(<Rich />);
      expect(website()).not.toBeInTheDocument();
      const before = box(screen.getByRole('link', { name: 'Calendar' })).top;
      await userEvent.click(projects());
      await animationsSettled();
      expect(projects()).toHaveAttribute('aria-expanded', 'true');
      expect(website()).toBeVisible();
      expect(box(website()!).top).toBeGreaterThanOrEqual(box(projects()).bottom);
      expect(box(screen.getByRole('link', { name: 'Calendar' })).top).toBeGreaterThan(before);
      expect(await axeViolations(document.body, { contrast: true })).toEqual([]);
      await userEvent.click(projects());
      await waitFor(() => expect(website()).not.toBeInTheDocument());
    });

    it('collapsed, opens them beside the icon, and a chosen page closes the panel', async () => {
      render(<Rich collapsed />);
      projects().focus();
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(website()).toBeVisible());
      await animationsSettled();
      expect(projects()).toHaveAttribute('aria-expanded', 'true');
      expect(box(website()!).left).toBeGreaterThan(box(projects()).right);
      expect(await axeViolations(document.body, { contrast: true })).toEqual([]);
      await userEvent.click(website()!);
      await waitFor(() => expect(projects()).toHaveAttribute('aria-expanded', 'false'));
    });

    it('collapsed, Esc closes the panel and gives the focus back', async () => {
      render(<Rich collapsed />);
      projects().focus();
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(website()).toBeVisible());
      website()!.focus();
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(projects()).toHaveFocus());
      await waitFor(() => expect(website()).not.toBeInTheDocument());
    });

    it('on a phone, opens them above the bar', async () => {
      await page.viewport(320, 600);
      render(<Rich />);
      await userEvent.click(projects());
      await waitFor(() => expect(website()).toBeVisible());
      await animationsSettled();
      const panel = document.querySelector('.azio-nav-submenu__floating')!;
      expect(box(panel).bottom).toBeLessThanOrEqual(box(projects()).top);
      expect(box(panel).left).toBeGreaterThanOrEqual(0);
      expect(await axeViolations(document.body, { contrast: true })).toEqual([]);
    });

    it('expanding the sidebar with the panel open does not leave it behind', async () => {
      render(<Rich collapsed />);
      projects().focus();
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(website()).toBeVisible());
      act(() => screen.getByRole('button', { name: 'Sidebar' }).click());
      await waitFor(() => expect(projects()).toHaveAttribute('aria-expanded', 'false'));
      expect(website()).not.toBeInTheDocument();
    });

    it.each([
      ['expanded', 800, false],
      ['collapsed', 800, true],
      ['on a phone', 320, false],
    ])('%s, the menu of the account stays on the screen', async (_, width, collapsed) => {
      await page.viewport(width, 600);
      render(<Rich collapsed={collapsed} />);
      const user = screen.getByRole('button', { name: /Ana Souza/ });
      await userEvent.click(user);
      const menu = await screen.findByRole('menu');
      await animationsSettled();
      const { left, right, top, bottom } = box(menu);
      expect(Math.min(left, top)).toBeGreaterThanOrEqual(0);
      expect(right).toBeLessThanOrEqual(width);
      expect(bottom).toBeLessThanOrEqual(600);
      const covers =
        left < box(user).right - 1 &&
        right > box(user).left + 1 &&
        top < box(user).bottom - 1 &&
        bottom > box(user).top + 1;
      expect(covers).toBe(false);
      expect(await axeViolations(document.body, { contrast: true })).toEqual([]);
    });
  });
});
