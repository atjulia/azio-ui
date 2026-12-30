import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Breadcrumb, BreadcrumbItem } from './Breadcrumb.js';

it('has a separator between the levels, and a long path wraps instead of overflowing', () => {
  render(
    <div style={{ inlineSize: 160 }}>
      <Breadcrumb label="You are here">
        <BreadcrumbItem href="#home">Home</BreadcrumbItem>
        <BreadcrumbItem href="#projects">Projects</BreadcrumbItem>
        <BreadcrumbItem current>AVeryLongNameWithoutAnySpaceToBreakTheLine</BreadcrumbItem>
      </Breadcrumb>
    </div>,
  );
  const items = screen.getAllByRole('listitem');
  expect(items.map((item) => item.firstElementChild!.getClientRects().length)).toEqual([0, 1, 1]);
  const nav = screen.getByRole('navigation');
  expect(nav.scrollWidth).toBe(nav.clientWidth);
});

it('a level with only an icon is wide enough to hit, and the first one lines up with the page', () => {
  render(
    <Breadcrumb label="You are here">
      <BreadcrumbItem href="#home" aria-label="Home">
        <svg width="16" height="16" aria-hidden="true" />
      </BreadcrumbItem>
    </Breadcrumb>,
  );
  const link = screen.getByRole('link', { name: 'Home' });
  const { width, height } = link.getBoundingClientRect();
  expect(Math.min(width, height)).toBeGreaterThanOrEqual(24);
  expect(link.firstElementChild!.getBoundingClientRect().left).toBe(
    screen.getByRole('navigation').getBoundingClientRect().left,
  );
});
