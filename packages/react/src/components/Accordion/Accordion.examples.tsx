import { Accordion, AccordionContent, AccordionItem, AccordionTitle } from './Accordion.js';

export function Default() {
  return (
    <Accordion style={{ maxInlineSize: '32rem' }}>
      <AccordionItem open>
        <AccordionTitle>Como cancelo a assinatura?</AccordionTitle>
        <AccordionContent>
          Em Configurações, abra Plano e escolha Cancelar. O acesso continua até o fim do período já
          pago.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem>
        <AccordionTitle>Posso trocar de plano?</AccordionTitle>
        <AccordionContent>
          Sim, a qualquer momento. A diferença aparece na próxima fatura.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem>
        <AccordionTitle>Quais são as formas de pagamento?</AccordionTitle>
        <AccordionContent>Cartão de crédito, boleto e Pix.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

/** Abrir um item fecha os outros. */
export function Exclusive() {
  return (
    <Accordion exclusive style={{ maxInlineSize: '32rem' }}>
      <AccordionItem open>
        <AccordionTitle>Como cancelo a assinatura?</AccordionTitle>
        <AccordionContent>
          Em Configurações, abra Plano e escolha Cancelar. O acesso continua até o fim do período já
          pago.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem>
        <AccordionTitle>Posso trocar de plano?</AccordionTitle>
        <AccordionContent>
          Sim, a qualquer momento. A diferença aparece na próxima fatura.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem>
        <AccordionTitle>Quais são as formas de pagamento?</AccordionTitle>
        <AccordionContent>Cartão de crédito, boleto e Pix.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
