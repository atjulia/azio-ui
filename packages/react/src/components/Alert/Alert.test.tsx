import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Alert, AlertTitle } from './Alert.js';

describe('Alert', () => {
  it('is not announced by default', () => {
    render(<Alert>Updated every night.</Alert>);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('accepts role="alert" for urgent problems', () => {
    render(
      <Alert role="alert" variant="danger">
        No connection.
      </Alert>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('No connection.');
  });

  it.each(['neutral', 'success', 'warning', 'danger'] as const)(
    'the %s variant has a decorative icon',
    (variant) => {
      const { container } = render(<Alert variant={variant}>Message</Alert>);
      expect(container.firstElementChild).toHaveAttribute('data-variant', variant);
      expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    },
  );

  it('forwards ref, className and attributes', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Alert ref={ref} className="custom" id="notice">
        <AlertTitle className="title">Title</AlertTitle>
      </Alert>,
    );
    expect(ref.current).toHaveClass('azio-alert', 'custom');
    expect(ref.current).toHaveAttribute('id', 'notice');
    expect(screen.getByText('Title')).toHaveClass('azio-alert-title', 'title');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <Alert variant="warning">
        <AlertTitle>Your plan expires tomorrow</AlertTitle>
        Renew to continue.
      </Alert>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
