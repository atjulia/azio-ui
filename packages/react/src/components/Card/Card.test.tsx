import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Card, CardButton, CardHeader, CardLink, CardMedia, CardTitle } from './Card.js';

describe('Card', () => {
  it('takes ref, className, attributes and color', async () => {
    let node: HTMLDivElement | null = null;
    const { container } = render(
      <Card
        ref={(element) => {
          node = element;
        }}
        className="mine"
        data-testid="card"
        color="blue"
      >
        <CardHeader>
          <CardTitle>Website</CardTitle>
        </CardHeader>
      </Card>,
    );
    const card = screen.getByTestId('card');
    expect(card).toBe(node);
    expect(card).toHaveClass('azio-card', 'mine');
    expect(card).toHaveAttribute('data-color', 'blue');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('has a title at the level the page needs', () => {
    render(
      <>
        <CardTitle>Default</CardTitle>
        <CardTitle level={2}>Two</CardTitle>
      </>,
    );
    expect(screen.getByRole('heading', { level: 3, name: 'Default' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Two' })).toBeInTheDocument();
  });

  it('has two sizes, and takes an image', async () => {
    const { container } = render(
      <Card size="sm" data-testid="card">
        <CardMedia className="mine">
          <img src="data:," alt="Team at the beach" />
        </CardMedia>
      </Card>,
    );
    expect(screen.getByTestId('card')).toHaveAttribute('data-size', 'sm');
    expect(screen.getByRole('img', { name: 'Team at the beach' }).parentElement).toHaveClass(
      'azio-card-media',
      'mine',
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it('hands its props to the link of a router', () => {
    render(
      <CardLink
        render={(props) => (
          <a {...props} href="/app/1" data-router="">
            {props.children}
          </a>
        )}
      >
        Website
      </CardLink>,
    );
    const link = screen.getByRole('link', { name: 'Website' });
    expect(link).toHaveClass('azio-cover');
    expect(link).toHaveAttribute('data-router');
  });

  it('CardButton does not submit a form by accident', () => {
    const onClick = vi.fn();
    render(<CardButton onClick={onClick}>Open</CardButton>);
    const button = screen.getByRole('button', { name: 'Open' });
    expect(button).toHaveAttribute('type', 'button');
    button.click();
    expect(onClick).toHaveBeenCalledOnce();
  });
});
