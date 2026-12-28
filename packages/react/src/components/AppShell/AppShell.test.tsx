import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { NavItem } from '../NavItem/index.js';
import {
  AppShell,
  AppShellFooter,
  AppShellHeader,
  AppShellMain,
  AppShellNav,
  AppShellSidebar,
  AppShellToggle,
  AppShellUser,
} from './AppShell.js';
import type { AppShellProps } from './AppShell.js';

const icon = <svg aria-hidden="true" width="16" height="16" />;

function Example(props: Partial<AppShellProps>) {
  return (
    <AppShell skipLinkLabel="Skip to content" {...props}>
      <AppShellSidebar>
        <AppShellHeader>
          Logo
          <AppShellToggle label="Sidebar">{icon}</AppShellToggle>
        </AppShellHeader>
        <AppShellNav aria-label="Main">
          <NavItem href="#home" icon={icon} current>
            Home
          </NavItem>
          <NavItem href="#inbox" icon={icon} count={3}>
            Inbox
          </NavItem>
        </AppShellNav>
        <AppShellFooter>Account</AppShellFooter>
      </AppShellSidebar>
      <AppShellMain>Page</AppShellMain>
    </AppShell>
  );
}

const toggle = () => screen.getByRole('button', { name: 'Sidebar' });

describe('AppShell', () => {
  it('has landmarks, the current page and the count after the text', async () => {
    const { container } = render(<Example />);
    expect(screen.getByRole('main')).toHaveTextContent('Page');
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    const inbox = screen.getByRole('link', { name: /Inbox\s*3/ });
    expect(inbox).not.toHaveAttribute('aria-current');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('the skip link is the first stop and moves the focus to the page', async () => {
    render(<Example />);
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('main')).toHaveFocus();
    expect(location.hash).toBe('');
  });

  it('collapses on its own, keeping the names and the focus', async () => {
    const onCollapsedChange = vi.fn();
    const { container } = render(<Example onCollapsedChange={onCollapsedChange} />);
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(toggle());
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(toggle()).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Inbox\s*3/ })).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('controlled, waits for the application', async () => {
    const onCollapsedChange = vi.fn();
    render(<Example collapsed onCollapsedChange={onCollapsedChange} />);
    await userEvent.click(toggle());
    expect(onCollapsedChange).toHaveBeenCalledWith(false);
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
  });

  it('explains the wrong composition', () => {
    expect(() => render(<AppShellMain />)).toThrow(/must be inside an AppShell/);
  });

  it('without actions, the account is only text', () => {
    render(
      <AppShell skipLinkLabel="Skip">
        <AppShellUser name="Ana Souza" description="Design" />
      </AppShell>,
    );
    expect(screen.getByText('Ana Souza')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
