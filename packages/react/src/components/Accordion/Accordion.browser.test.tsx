import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Accordion, AccordionContent, AccordionItem, AccordionTitle } from './Accordion.js';

function Example({ exclusive = false, onToggle }: { exclusive?: boolean; onToggle?: () => void }) {
  return (
    <Accordion exclusive={exclusive}>
      {['Um', 'Dois'].map((title) => (
        <AccordionItem key={title} onToggle={onToggle}>
          <AccordionTitle>{title}</AccordionTitle>
          <AccordionContent>Conteúdo {title}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

const item = (title: string) => screen.getByText(title).closest('details')!;

describe('Accordion no navegador', () => {
  it('abre e fecha por Enter e Espaço', async () => {
    const onToggle = vi.fn();
    render(<Example onToggle={onToggle} />);
    screen.getByText('Um').focus();
    await userEvent.keyboard('{Enter}');
    expect(item('Um').open).toBe(true);
    await vi.waitFor(() => expect(onToggle).toHaveBeenCalled());
    await vi.waitFor(() => expect(screen.getByText('Conteúdo Um')).toBeVisible());
    await userEvent.keyboard(' ');
    expect(item('Um').open).toBe(false);
  });

  it('mantém vários abertos, ou só um quando é exclusivo', async () => {
    const { rerender } = render(<Example />);
    await userEvent.click(screen.getByText('Um'));
    await userEvent.click(screen.getByText('Dois'));
    expect([item('Um').open, item('Dois').open]).toEqual([true, true]);

    rerender(<Example key="exclusivo" exclusive />);
    await userEvent.click(screen.getByText('Um'));
    await userEvent.click(screen.getByText('Dois'));
    expect([item('Um').open, item('Dois').open]).toEqual([false, true]);
  });
});
