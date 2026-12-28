import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Button } from '../Button/index.js';
import { Tooltip } from './Tooltip.js';

/** Opening, closing and positioning are tested in `Tooltip.browser.test.tsx`. */
describe('Tooltip', () => {
  it('describes the element, adding to the description it already has', async () => {
    const { container } = render(
      <>
        <p id="help">Help.</p>
        <Tooltip content="Everyone will see it.">
          <Button aria-describedby="help">Share</Button>
        </Tooltip>
      </>,
    );
    const button = screen.getByRole('button', { name: 'Share' });
    expect(button).toHaveAccessibleDescription('Help. Everyone will see it.');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('with type="label", names an icon-only button', async () => {
    const { container } = render(
      <Tooltip content="Close" type="label">
        <Button>
          <svg aria-hidden="true" />
        </Button>
      </Tooltip>,
    );
    const button = screen.getByRole('button', { name: 'Close' });
    expect(button).not.toHaveAttribute('aria-describedby');
    expect(await axeViolations(container)).toEqual([]);
  });
});
