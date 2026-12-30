import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Breadcrumb, BreadcrumbItem } from './Breadcrumb.js';

describe('Breadcrumb', () => {
  it('is a named navigation with the levels in order, and the last one is not a link', async () => {
    const { container } = render(
      <Breadcrumb label="You are here">
        <BreadcrumbItem href="/">Home</BreadcrumbItem>
        <BreadcrumbItem href="/projects">Projects</BreadcrumbItem>
        <BreadcrumbItem current>Website</BreadcrumbItem>
      </Breadcrumb>,
    );
    expect(screen.getByRole('navigation', { name: 'You are here' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Home',
      'Projects',
      'Website',
    ]);
    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '/',
      '/projects',
    ]);
    expect(screen.getByText('Website')).toHaveAttribute('aria-current', 'page');
    expect(container.querySelectorAll('[aria-current]')).toHaveLength(1);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('renders the link of a router, or anything else in its place', () => {
    render(
      <Breadcrumb label="You are here">
        <BreadcrumbItem
          render={(props) => (
            <a {...props} data-router="" href="/">
              {props.children}
            </a>
          )}
        >
          Home
        </BreadcrumbItem>
        <BreadcrumbItem render={() => <button>More levels</button>} />
        <BreadcrumbItem current href="/website">
          Website
        </BreadcrumbItem>
      </Breadcrumb>,
    );
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('data-router');
    expect(screen.getByRole('link', { name: 'Home' })).toHaveClass('azio-breadcrumb__link');
    expect(screen.getByRole('button', { name: 'More levels' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Website' })).toHaveAttribute('aria-current', 'page');
  });

  it('forwards ref, className and attributes', () => {
    const nav = createRef<HTMLElement>();
    const item = createRef<HTMLAnchorElement>();
    render(
      <Breadcrumb ref={nav} label="You are here" className="mine" id="b">
        <BreadcrumbItem ref={item} current className="yours" id="i">
          Home
        </BreadcrumbItem>
      </Breadcrumb>,
    );
    expect(nav.current).toHaveClass('azio-breadcrumb', 'mine');
    expect(nav.current).toHaveAttribute('id', 'b');
    expect(item.current).toHaveClass('azio-breadcrumb__link', 'yours');
    expect(item.current).toHaveAttribute('id', 'i');
  });
});
