import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from './Popover.js';

describe('Popover', () => {
  it('links the button to the panel, which it names', async () => {
    const { container } = render(
      <Popover>
        <PopoverTrigger className="mine">Filters</PopoverTrigger>
        <PopoverContent>
          <PopoverClose>Done</PopoverClose>
        </PopoverContent>
      </Popover>,
    );
    const trigger = screen.getByText('Filters');
    const panel = screen.getByRole('dialog', { hidden: true });
    expect(trigger).toHaveClass('azio-button', 'mine');
    expect(trigger).toHaveAttribute('popovertarget', panel.id);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(panel).toHaveAttribute('aria-labelledby', trigger.id);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('aria-label replaces the name from the button', () => {
    render(
      <Popover>
        <PopoverTrigger>Filters</PopoverTrigger>
        <PopoverContent aria-label="Task filters" />
      </Popover>,
    );
    const panel = screen.getByRole('dialog', { hidden: true });
    expect(panel).toHaveAttribute('aria-label', 'Task filters');
    expect(panel).not.toHaveAttribute('aria-labelledby');
  });

  it('the title and the description name and describe the panel', () => {
    render(
      <Popover>
        <PopoverTrigger>Filters</PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Task filters</PopoverTitle>
            <PopoverDescription>For every list.</PopoverDescription>
            <PopoverClose label="Close" />
          </PopoverHeader>
        </PopoverContent>
      </Popover>,
    );
    const panel = screen.getByRole('dialog', { hidden: true });
    expect(panel).toHaveAttribute('aria-labelledby', screen.getByText('Task filters').id);
    expect(panel).toHaveAttribute('aria-describedby', screen.getByText('For every list.').id);
    expect(screen.getByLabelText('Close')).toHaveClass('azio-icon-button');
  });

  it('explains the wrong composition', () => {
    expect(() => render(<PopoverContent />)).toThrow(/must be inside a Popover/);
  });
});
