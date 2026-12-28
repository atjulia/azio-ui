import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { NavItem } from './NavItem.js';

const icon = <svg aria-hidden="true" width="16" height="16" />;

describe('NavItem', () => {
  it('is a link in a list, with ref, className and attributes', async () => {
    let node: HTMLAnchorElement | null = null;
    const { container } = render(
      <ul>
        <NavItem
          ref={(element) => {
            node = element;
          }}
          href="/inbox"
          className="mine"
          icon={icon}
          current
        >
          Inbox
        </NavItem>
      </ul>,
    );
    const link = screen.getByRole('link', { name: 'Inbox' });
    expect(link).toBe(node);
    expect(link).toHaveClass('azio-nav-item', 'mine');
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('shows a count of zero, and nothing without a count', () => {
    render(
      <ul>
        <NavItem href="/a" icon={icon} count={0}>
          Zero
        </NavItem>
        <NavItem href="/b" icon={icon}>
          None
        </NavItem>
      </ul>,
    );
    expect(screen.getByRole('link', { name: /Zero\s*0/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'None' })).toBeInTheDocument();
  });

  it('hands its props to the link of a router', () => {
    render(
      <ul>
        <NavItem
          render={(props) => (
            <a {...props} href="/app/inbox">
              {props.children}
            </a>
          )}
          icon={icon}
          current
        >
          Inbox
        </NavItem>
      </ul>,
    );
    const link = screen.getByRole('link', { name: 'Inbox' });
    expect(link).toHaveAttribute('href', '/app/inbox');
    expect(link).toHaveAttribute('aria-current', 'page');
  });
});
