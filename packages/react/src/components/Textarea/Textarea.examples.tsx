import { Button } from '../Button/Button.js';
import { Field, FieldCounter, FieldDescription, FieldError } from '../Field/index.js';
import { Label } from '../Label/Label.js';
import { Textarea } from './Textarea.js';

export function Default() {
  return (
    <Field style={{ maxInlineSize: '22rem' }}>
      <Label>Mensagem</Label>
      <Textarea rows={3} placeholder="Como podemos ajudar?" />
      <FieldDescription>Respondemos em até um dia útil.</FieldDescription>
      <FieldError>Escreva uma mensagem.</FieldError>
    </Field>
  );
}

/**
 * O contador deixa passar do limite, para um texto colado não ser cortado sem aviso, e o navegador não envia até
 * caber. O leitor de tela lê quantos faltam ao chegar no campo e, perto do fim, depois de uma pausa na digitação.
 */
export function Counter() {
  return (
    <form
      onSubmit={(event) => event.preventDefault()}
      style={{ display: 'grid', gap: 'var(--azio-space-4)', maxInlineSize: '22rem' }}
    >
      <Field required>
        <Label>Mensagem</Label>
        <Textarea
          rows={3}
          name="mensagem"
          defaultValue="O pedido chegou hoje, mas veio com um item a menos."
        />
        <FieldCounter
          max={60}
          message={(left) =>
            left < 0 ? `${-left} caracteres a mais` : `Faltam ${left} caracteres para o limite`
          }
        />
        <FieldError when="missing">Escreva uma mensagem.</FieldError>
        <FieldError when="invalid">Use até 60 caracteres.</FieldError>
      </Field>
      <Button type="submit" style={{ justifySelf: 'start' }}>
        Enviar mensagem
      </Button>
    </form>
  );
}

export function Invalid() {
  return (
    <Field invalid style={{ maxInlineSize: '22rem' }}>
      <Label>Mensagem</Label>
      <Textarea rows={3} placeholder="Como podemos ajudar?" />
      <FieldDescription>Respondemos em até um dia útil.</FieldDescription>
      <FieldError>Escreva uma mensagem.</FieldError>
    </Field>
  );
}

export function Disabled() {
  return (
    <Field disabled style={{ maxInlineSize: '22rem' }}>
      <Label>Mensagem</Label>
      <Textarea rows={3} placeholder="Como podemos ajudar?" />
      <FieldDescription>Respondemos em até um dia útil.</FieldDescription>
      <FieldError>Escreva uma mensagem.</FieldError>
    </Field>
  );
}
