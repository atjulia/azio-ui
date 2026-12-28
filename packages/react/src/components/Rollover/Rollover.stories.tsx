import type { Meta, StoryObj } from '@storybook/react-vite';
import { X } from 'lucide-react';
import { Fragment, useState } from 'react';
import { Button } from '../Button/Button.js';
import {
  Dialog,
  DialogActions,
  DialogClose,
  DialogDescription,
  DialogTitle,
} from '../Dialog/Dialog.js';
import type { DialogSize } from '../Dialog/Dialog.js';
import { Field } from '../Field/Field.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { Textarea } from '../Textarea/Textarea.js';
import {
  Rollover,
  RolloverBody,
  RolloverClose,
  RolloverConfirm,
  RolloverDescription,
  RolloverDiscard,
  RolloverFooter,
  RolloverHeader,
  RolloverKeepEditing,
  RolloverTitle,
} from './Rollover.js';
import type { RolloverProps, RolloverSide } from './Rollover.js';

const meta = {
  title: 'Components/Rollover',
  component: Rollover,
  subcomponents: {
    RolloverHeader,
    RolloverTitle,
    RolloverDescription,
    RolloverBody,
    RolloverFooter,
    RolloverClose,
    RolloverConfirm,
    RolloverDiscard,
    RolloverKeepEditing,
  },
  tags: ['autodocs'],
  argTypes: {
    open: { control: false },
    confirmClose: { control: false },
    side: { control: 'inline-radio', options: ['end', 'start', 'bottom'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    closedby: { control: 'inline-radio', options: ['any', 'closerequest', 'none'] },
  },
} satisfies Meta<typeof Rollover>;

export default meta;
type Story = StoryObj<typeof meta>;

const initial = { name: 'Site novo', due: '2027-03-12', notes: '' };

function EditExample(props: RolloverProps) {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const isDirty = JSON.stringify(draft) !== JSON.stringify(saved);

  return (
    <>
      <Button
        variant="secondary"
        onClick={() => {
          setDraft(saved);
          setOpen(true);
        }}
      >
        Editar {saved.name}
      </Button>
      <Rollover {...props} open={open} onClose={() => setOpen(false)} confirmClose={isDirty}>
        <RolloverHeader>
          <RolloverTitle>Editar projeto</RolloverTitle>
          <RolloverDescription>Toda a equipe vê as mudanças.</RolloverDescription>
          <RolloverClose label="Fechar">
            <X />
          </RolloverClose>
        </RolloverHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSaved(draft);
            setOpen(false);
          }}
        >
          <RolloverBody
            style={{ display: 'grid', alignContent: 'start', gap: 'var(--azio-space-5)' }}
          >
            <Field required>
              <Label>Nome</Label>
              <Input
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              />
            </Field>
            <Field>
              <Label>Prazo</Label>
              <Input
                type="date"
                value={draft.due}
                onChange={(event) => setDraft({ ...draft, due: event.target.value })}
              />
            </Field>
            <Field>
              <Label>Anotações</Label>
              <Textarea
                value={draft.notes}
                onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
              />
            </Field>
          </RolloverBody>
          <RolloverFooter>
            <RolloverClose>Cancelar</RolloverClose>
            <Button type="submit">Salvar</Button>
          </RolloverFooter>
          <RolloverConfirm message="Sair sem salvar?">
            <RolloverDiscard>Descartar</RolloverDiscard>
            <RolloverKeepEditing>Continuar editando</RolloverKeepEditing>
          </RolloverConfirm>
        </form>
      </Rollover>
    </>
  );
}

/**
 * Mude algo e tente sair: Esc, clique fora, Fechar e Cancelar perguntam antes. Sem mudanças, o
 * painel fecha direto. Fechar a aba do navegador não passa por aqui: trate com `beforeunload`.
 */
export const EditWithUnsavedChanges: Story = { render: (args) => <EditExample {...args} /> };

const sides = [
  { side: 'end', label: 'No fim' },
  { side: 'start', label: 'No começo' },
  { side: 'bottom', label: 'Embaixo' },
] as const;

function OptionsExample({
  options,
}: {
  options: readonly { label: string; side?: RolloverSide; size?: DialogSize }[];
}) {
  const [opened, setOpened] = useState<number | null>(null);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--azio-space-2)' }}>
      {options.map(({ label, ...option }, index) => (
        <Fragment key={label}>
          <Button variant="secondary" onClick={() => setOpened(index)}>
            {label}
          </Button>
          <Rollover {...option} open={opened === index} onClose={() => setOpened(null)}>
            <RolloverHeader>
              <RolloverTitle>Compartilhar projeto</RolloverTitle>
              <RolloverDescription>Quem tiver o link pode ver.</RolloverDescription>
              <RolloverClose label="Fechar">
                <X />
              </RolloverClose>
            </RolloverHeader>
            <RolloverBody>
              <Field>
                <Label>Link</Label>
                <Input readOnly defaultValue="https://exemplo.com/site-novo" />
              </Field>
            </RolloverBody>
            <RolloverFooter>
              <RolloverClose>Cancelar</RolloverClose>
              <Button onClick={() => setOpened(null)}>Copiar link</Button>
            </RolloverFooter>
          </Rollover>
        </Fragment>
      ))}
    </div>
  );
}

/** O de baixo também fecha ao ser arrastado. É o que alcança melhor o polegar no celular. */
export const Sides: Story = { render: () => <OptionsExample options={sides} /> };

/** Nos lados, muda a largura. Embaixo, a altura máxima: o painel não passa do conteúdo. */
export const Sizes: Story = {
  render: () => (
    <OptionsExample
      options={[
        { size: 'sm', label: 'Pequeno' },
        { size: 'md', label: 'Médio' },
        { size: 'lg', label: 'Grande' },
      ]}
    />
  ),
};

function DetailsExample(props: RolloverProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Ver histórico
      </Button>
      <Rollover {...props} open={open} onClose={() => setOpen(false)}>
        <RolloverHeader>
          <RolloverTitle>Histórico</RolloverTitle>
          <RolloverClose label="Fechar">
            <X />
          </RolloverClose>
        </RolloverHeader>
        <RolloverBody>
          {Array.from({ length: 24 }, (_, index) => (
            <p key={index}>Versão {24 - index}: o cabeçalho fica parado enquanto o texto rola.</p>
          ))}
        </RolloverBody>
      </Rollover>
    </>
  );
}

export const LongContent: Story = { render: (args) => <DetailsExample {...args} /> };

function QuickDecision() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Sair da equipe
      </Button>
      <Dialog size="sm" open={open} onClose={() => setOpen(false)}>
        <DialogTitle>Sair da equipe?</DialogTitle>
        <DialogDescription>Você pode pedir para voltar depois.</DialogDescription>
        <DialogActions>
          <DialogClose>Cancelar</DialogClose>
          <Button onClick={() => setOpen(false)}>Sair da equipe</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

/** Quando não usar: para uma decisão rápida, o `Dialog` ocupa menos e fica no centro da atenção. */
export const WhenNotToUse: Story = { render: () => <QuickDecision /> };
