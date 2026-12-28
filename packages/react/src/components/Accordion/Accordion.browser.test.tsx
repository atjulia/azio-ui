import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Accordion, AccordionContent, AccordionItem, AccordionTitle } from './Accordion.js';

function Example({ exclusive = false, onToggle }: { exclusive?: boolean; onToggle?: () => void }) {
  return (
    <Accordion exclusive={exclusive}>
      {['One', 'Two'].map((title) => (
        <AccordionItem key={title} onToggle={onToggle}>
          <AccordionTitle>{title}</AccordionTitle>
          <AccordionContent>Content {title}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

const item = (title: string) => screen.getByText(title).closest('details')!;

describe('Accordion in the browser', () => {
  it('opens and closes with Enter and Space', async () => {
    const onToggle = vi.fn();
    render(<Example onToggle={onToggle} />);
    screen.getByText('One').focus();
    await userEvent.keyboard('{Enter}');
    expect(item('One').open).toBe(true);
    await vi.waitFor(() => expect(onToggle).toHaveBeenCalled());
    await vi.waitFor(() => expect(screen.getByText('Content One')).toBeVisible());
    await userEvent.keyboard(' ');
    expect(item('One').open).toBe(false);
  });

  it('keeps several open, or only one when exclusive', async () => {
    const { rerender } = render(<Example />);
    await userEvent.click(screen.getByText('One'));
    await userEvent.click(screen.getByText('Two'));
    expect([item('One').open, item('Two').open]).toEqual([true, true]);

    rerender(<Example key="exclusive" exclusive />);
    await userEvent.click(screen.getByText('One'));
    await userEvent.click(screen.getByText('Two'));
    expect([item('One').open, item('Two').open]).toEqual([false, true]);
  });
});
