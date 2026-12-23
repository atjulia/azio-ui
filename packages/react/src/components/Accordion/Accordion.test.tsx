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
        <AccordionTitle>Um</AccordionTitle>
        <AccordionContent>Conteúdo um</AccordionContent>
      </AccordionItem>
      <AccordionItem>
        <AccordionTitle>Dois</AccordionTitle>
        <AccordionContent>Conteúdo dois</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

const names = (container: Element) =>
  Array.from(container.querySelectorAll('details'), (item) => item.getAttribute('name'));

describe('Accordion', () => {
  it('por padrão, os itens são independentes', () => {
    const { container } = render(<Example />);
    expect(names(container)).toEqual([null, null]);
  });

  it('exclusivo, os itens de cada Accordion têm um nome só deles', () => {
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

  it('repassa ref, className e atributos', () => {
    const ref = createRef<HTMLDetailsElement>();
    render(
      <AccordionItem ref={ref} className="meu" id="item">
        <AccordionTitle className="titulo">Sozinho</AccordionTitle>
        <AccordionContent className="conteudo">Texto</AccordionContent>
      </AccordionItem>,
    );
    expect(ref.current).toHaveClass('azio-accordion-item', 'meu');
    expect(ref.current).toHaveAttribute('id', 'item');
    expect(screen.getByText('Sozinho')).toHaveClass('azio-accordion-title', 'titulo');
    expect(screen.getByText('Texto')).toHaveClass('azio-accordion-content', 'conteudo');
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = render(<Example />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
