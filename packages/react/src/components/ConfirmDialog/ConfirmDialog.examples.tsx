import { useState } from 'react';
import { Button } from '../Button/Button.js';
import { Field, FieldDescription, FieldError } from '../Field/Field.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { toast, Toaster } from '../Toast/index.js';
import { ConfirmDialog } from './ConfirmDialog.js';

/** O foco começa em Cancelar: um Enter por engano não apaga nada. */
export function Default() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const remove = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setOpen(false);
    }, 1000);
  };
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Excluir projeto
      </Button>
      <ConfirmDialog
        title="Excluir o projeto Site novo?"
        description="Todos os arquivos serão apagados. Esta ação não pode ser desfeita."
        confirmLabel="Excluir projeto"
        cancelLabel="Cancelar"
        open={open}
        loading={loading}
        onClose={() => setOpen(false)}
        onConfirm={remove}
      />
    </>
  );
}

/** Peça a senha quando for preciso ter certeza de quem está confirmando. */
export function WithPassword() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const remove = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setOpen(false);
    }, 1000);
  };
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Excluir projeto
      </Button>
      <ConfirmDialog
        title="Excluir o projeto Site novo?"
        description="Todos os arquivos serão apagados. Esta ação não pode ser desfeita."
        confirmLabel="Excluir projeto"
        cancelLabel="Cancelar"
        open={open}
        loading={loading}
        onClose={() => setOpen(false)}
        onConfirm={remove}
      >
        <Field required>
          <Label>Sua senha</Label>
          <Input type="password" name="password" autoComplete="current-password" />
        </Field>
      </ConfirmDialog>
    </>
  );
}

/** Peça um texto só no que é grave e raro: digitar dá tempo de perceber o engano. */
export function WithTypedName() {
  const [open, setOpen] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const close = () => {
    setOpen(false);
    setInvalid(false);
  };
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Excluir projeto
      </Button>
      <ConfirmDialog
        title="Excluir o projeto Site novo?"
        description="Todos os arquivos serão apagados. Esta ação não pode ser desfeita."
        confirmLabel="Excluir projeto"
        cancelLabel="Cancelar"
        open={open}
        onClose={close}
        onConfirm={(event) => {
          const typed = new FormData(event.currentTarget).get('name');
          if (typed === 'Site novo') close();
          else setInvalid(true);
        }}
      >
        <Field required invalid={invalid}>
          <Label>Nome do projeto</Label>
          <Input name="name" autoComplete="off" />
          <FieldDescription>Digite Site novo para confirmar.</FieldDescription>
          {invalid && <FieldError>O nome não é igual ao do projeto.</FieldError>}
        </Field>
      </ConfirmDialog>
    </>
  );
}

/** Quando não usar: se dá para desfazer, faça na hora e ofereça "Desfazer". */
export function WhenNotToUse() {
  return (
    <>
      <Button
        variant="secondary"
        onClick={() =>
          toast('Projeto arquivado.', { action: { label: 'Desfazer', onClick: () => {} } })
        }
      >
        Arquivar projeto
      </Button>
      <Toaster label="Notificações" closeLabel="Fechar" />
    </>
  );
}
