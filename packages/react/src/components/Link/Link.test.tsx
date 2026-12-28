import { render, screen } from '@testing-library/react';
import type { ComponentPropsWithRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Link } from './Link.js';

describe('Link', () => {
  it('is a native link that takes ref, className and attributes', async () => {
    let node: HTMLAnchorElement | null = null;
    const { container } = render(
      <Link
        ref={(element) => {
          node = element;
        }}
        href="/help"
        className="mine"
        target="_blank"
      >
        Help
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'Help' });
    expect(link).toBe(node);
    expect(link).toHaveClass('azio-link', 'mine');
    expect(link).toHaveAttribute('target', '_blank');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('hands its props to the link of a router', () => {
    const RouterLink = ({ to, ...props }: ComponentPropsWithRef<'a'> & { to: string }) => (
      <a {...props} href={`/app${to}`}>
        {props.children}
      </a>
    );
    render(
      <Link className="mine" render={(props) => <RouterLink {...props} to="/help" />}>
        Help
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'Help' });
    expect(link).toHaveAttribute('href', '/app/help');
    expect(link).toHaveClass('azio-link', 'mine');
  });
});
