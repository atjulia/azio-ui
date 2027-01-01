import { X } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '../Button/Button.js';
import { Field, FieldDescription } from '../Field/Field.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import {
  Dialog,
  DialogActions,
  DialogClose,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './Dialog.js';
import type { DialogProps } from './Dialog.js';

function ConfirmExample(props: DialogProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Excluir projeto
      </Button>
      <Dialog {...props} open={open} onClose={() => setOpen(false)}>
        <DialogTitle>Excluir projeto?</DialogTitle>
        <DialogDescription>
          Todos os arquivos serão apagados. Esta ação não pode ser desfeita.
        </DialogDescription>
        <DialogActions>
          <DialogClose>Cancelar</DialogClose>
          <Button variant="danger" onClick={() => setOpen(false)}>
            Excluir
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

/** Cancelar vem primeiro: recebe o foco inicial, e um Enter por engano não apaga nada. */
export function Confirmation() {
  return <ConfirmExample role="alertdialog" size="sm" />;
}

/** O clique no fundo também fecha. Adequado para conteúdo só de leitura. */
export function ClosedByBackdrop() {
  return <ConfirmExample closedby="any" />;
}

function FormExample(props: DialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('Projeto sem nome');
  return (
    <>
      <p>{name}</p>
      <Button onClick={() => setOpen(true)}>Renomear</Button>
      <Dialog {...props} open={open} onClose={() => setOpen(false)}>
        <DialogTitle>Renomear projeto</DialogTitle>
        <form
          style={{ marginBlockStart: 'var(--azio-space-4)' }}
          onSubmit={(event) => {
            event.preventDefault();
            setName(String(new FormData(event.currentTarget).get('name')));
            setOpen(false);
          }}
        >
          <Field required>
            <Label>Nome</Label>
            <Input name="name" defaultValue={name} />
            <FieldDescription>Visível para toda a equipe.</FieldDescription>
          </Field>
          <DialogActions>
            <DialogClose>Cancelar</DialogClose>
            <Button type="submit">Salvar</Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}

export function WithForm() {
  return <FormExample />;
}

function UncontrolledExample(props: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <Button onClick={() => ref.current?.showModal()}>Ver termos</Button>
      <Dialog {...props} ref={ref}>
        <DialogHeader>
          <DialogTitle>Termos de uso</DialogTitle>
          <DialogClose label="Fechar">
            <X />
          </DialogClose>
        </DialogHeader>
        {Array.from({ length: 20 }, (_, index) => (
          <p key={index}>
            {index + 1}. O conteúdo longo rola dentro do diálogo, e a página ao fundo fica parada.
          </p>
        ))}
        <DialogActions>
          <DialogClose variant="primary">Entendi</DialogClose>
        </DialogActions>
      </Dialog>
    </>
  );
}

/**
 * Com `DialogHeader`, o título e o botão de fechar ficam à vista enquanto o texto rola. Sem `open`, o
 * estado fica no DOM: abre-se pela `ref`.
 */
export function UncontrolledLongContent() {
  return <UncontrolledExample />;
}
