import { Button, Field, FieldError, Input, Label, Textarea } from '@azio-ui/react';
import { useState } from 'react';

export function ContactForm() {
  const [isSent, setIsSent] = useState(false);
  return (
    <form
      className="settings"
      onSubmit={(event) => {
        event.preventDefault();
        event.currentTarget.reset();
        setIsSent(true);
      }}
      onChange={() => setIsSent(false)}
    >
      <Field required>
        <Label>E-mail</Label>
        <Input name="email" type="email" autoComplete="off" />
        <FieldError when="missing">Digite o seu e-mail.</FieldError>
        <FieldError when="invalid">Digite um e-mail completo, como nome@exemplo.com.</FieldError>
      </Field>
      <Field required>
        <Label>Mensagem</Label>
        <Textarea name="message" rows={3} />
        <FieldError when="missing">Escreva a mensagem.</FieldError>
      </Field>
      <div className="settings__actions">
        <Button type="submit">Enviar</Button>
        <span role="status">{isSent && 'Tudo certo com os campos.'}</span>
      </div>
    </form>
  );
}
