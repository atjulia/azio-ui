import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { EmptyState, ErrorState } from './EmptyState.js';

describe('EmptyState', () => {
  it('has a heading at the level of the page, a description and actions', () => {
    render(
      <EmptyState icon={<svg />} title="No tasks yet" level={2} description="Create one.">
        <button>New task</button>
      </EmptyState>,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'No tasks yet' })).toBeInTheDocument();
    expect(screen.getByText('Create one.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'New task' })).toBeInTheDocument();
  });

  it('forwards ref, className and attributes', () => {
    const ref = createRef<HTMLDivElement>();
    render(<EmptyState ref={ref} className="mine" id="e" title="A" />);
    expect(ref.current).toHaveClass('azio-empty-state', 'mine');
    expect(ref.current).toHaveAttribute('id', 'e');
  });
});

describe('ErrorState', () => {
  it('is announced and tries again', async () => {
    const onRetry = vi.fn();
    render(<ErrorState title="Could not load" retryLabel="Try again" onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('while loading, does not try twice', async () => {
    const onRetry = vi.fn();
    render(<ErrorState title="Could not load" retryLabel="Try again" onRetry={onRetry} loading />);
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).not.toHaveBeenCalled();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <ErrorState level={2} title="Could not load" retryLabel="Try again" onRetry={() => {}} />,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
