'use client';

import { createContext, useContext, useId } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import './Accordion.css';

/** `name` comum dos itens, que faz o navegador manter só um aberto. */
const AccordionContext = createContext<string | undefined>(undefined);

export interface AccordionProps extends ComponentPropsWithRef<'div'> {
  /**
   * Abrir um item fecha os outros. Evite quando a pessoa pode querer comparar conteúdos: fechar
   * algo que ela abriu atrapalha.
   */
  exclusive?: boolean;
}

/**
 * Seções que abrem e fecham, sobre o `<details>` nativo: teclado, leitor de tela e busca na página
 * vêm do navegador. Não esconda aqui algo de que todos precisam.
 *
 * ```tsx
 * <Accordion>
 *   <AccordionItem open>
 *     <AccordionTitle>Como cancelo?</AccordionTitle>
 *     <AccordionContent>Em Configurações, escolha Plano.</AccordionContent>
 *   </AccordionItem>
 * </Accordion>
 * ```
 */
export function Accordion({ exclusive = false, className, ...props }: AccordionProps) {
  const name = useId();
  return (
    <AccordionContext value={exclusive ? name : undefined}>
      <div {...props} className={cx('azio-accordion', className)} />
    </AccordionContext>
  );
}

export interface AccordionItemProps extends Omit<ComponentPropsWithRef<'details'>, 'name'> {
  /**
   * Abre ou fecha o item quando muda. A pessoa continua podendo alterná-lo; para acompanhar, use
   * `onToggle` e leia `event.currentTarget.open`.
   */
  open?: boolean;
}

/** Uma seção. Também funciona sozinha, fora de um `Accordion`. */
export function AccordionItem({ className, ...props }: AccordionItemProps) {
  const name = useContext(AccordionContext);
  return <details {...props} name={name} className={cx('azio-accordion-item', className)} />;
}

export type AccordionTitleProps = ComponentPropsWithRef<'summary'>;

/** O que abre a seção. Precisa ser o primeiro filho do `AccordionItem`, sem links nem botões. */
export function AccordionTitle({ className, children, ...props }: AccordionTitleProps) {
  return (
    <summary {...props} className={cx('azio-accordion-title', className)}>
      {children}
      <svg
        aria-hidden="true"
        className="azio-accordion-title__icon"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 6l4 4 4-4" />
      </svg>
    </summary>
  );
}

export type AccordionContentProps = ComponentPropsWithRef<'div'>;

export function AccordionContent({ className, ...props }: AccordionContentProps) {
  return <div {...props} className={cx('azio-accordion-content', className)} />;
}
