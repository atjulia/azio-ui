import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Accordion, AccordionContent, AccordionItem, AccordionTitle } from './Accordion.js';
import type { AccordionProps } from './Accordion.js';

function Example(props: AccordionProps) {
  return (
    <Accordion {...props}>
      <AccordionItem open>
        <AccordionTitle>One</AccordionTitle>
        <AccordionContent>Content one</AccordionContent>
      </AccordionItem>
      <AccordionItem>
        <AccordionTitle>Two</AccordionTitle>
        <AccordionContent>Content two</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

const names = (container: Element) =>
  Array.from(container.querySelectorAll('details'), (item) => item.getAttribute('name'));

describe('Accordion', () => {
  it('by default, items are independent', () => {
    const { container } = render(<Example />);
    expect(names(container)).toEqual([null, null]);
  });

  it('when exclusive, the items of each Accordion share a name of their own', () => {
    const { container } = render(
      <>
        <Example exclusive />
        <Example exclusive />
      </>,
    );
    const [a, b, c, d] = names(container);
    expect(a).toBeTruthy();
    expect(b).toBe(a);
    expect(d).toBe(c);
    expect(c).not.toBe(a);
  });

  it('forwards ref, className and attributes', () => {
    const ref = createRef<HTMLDetailsElement>();
    render(
      <AccordionItem ref={ref} className="custom" id="item">
        <AccordionTitle className="title">Alone</AccordionTitle>
        <AccordionContent className="content">Text</AccordionContent>
      </AccordionItem>,
    );
    expect(ref.current).toHaveClass('azio-accordion-item', 'custom');
    expect(ref.current).toHaveAttribute('id', 'item');
    expect(screen.getByText('Alone')).toHaveClass('azio-accordion-title', 'title');
    expect(screen.getByText('Text')).toHaveClass('azio-accordion-content', 'content');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Example />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
