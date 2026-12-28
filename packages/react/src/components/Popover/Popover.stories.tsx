import type { Meta, StoryObj } from '@storybook/react-vite';
import { ListFilter, X } from 'lucide-react';
import { Avatar } from '../Avatar/Avatar.js';
import { Checkbox } from '../Checkbox/Checkbox.js';
import { Field, FieldDescription } from '../Field/Field.js';
import { Fieldset, Legend } from '../Fieldset/Fieldset.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { Link } from '../Link/Link.js';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from './Popover.js';

const meta = {
  title: 'Components/Popover',
  component: Popover,
  subcomponents: {
    PopoverTrigger,
    PopoverContent,
    PopoverHeader,
    PopoverTitle,
    PopoverDescription,
    PopoverFooter,
    PopoverClose,
  },
  tags: ['autodocs'],
  argTypes: { children: { control: false } },
  args: { children: null },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Fecha com Esc, com um clique fora ou quando o foco sai dele. */
export const Filters: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger>
        <ListFilter />
        Filtros
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Filtros</PopoverTitle>
          <PopoverDescription>Valem para todas as listas.</PopoverDescription>
          <PopoverClose label="Fechar">
            <X />
          </PopoverClose>
        </PopoverHeader>
        <Fieldset>
          <Legend>Situação</Legend>
          {['Em aberto', 'Concluído', 'Atrasado'].map((label, index) => (
            <Field key={label} orientation="horizontal">
              <Checkbox defaultChecked={index === 0} />
              <Label>{label}</Label>
            </Field>
          ))}
        </Fieldset>
        <PopoverFooter>
          <PopoverClose variant="ghost">Limpar</PopoverClose>
          <PopoverClose variant="primary">Aplicar</PopoverClose>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  ),
};

/** As partes são opcionais: um cartão de pessoa, por exemplo, só tem conteúdo. */
export const Details: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger variant="ghost">
        <Avatar aria-hidden size="sm" name="Ana Souza" color="pink" />
        Ana Souza
      </PopoverTrigger>
      <PopoverContent size="sm" align="center">
        <div style={{ display: 'flex', gap: 'var(--azio-space-3)', alignItems: 'center' }}>
          <Avatar aria-hidden size="lg" name="Ana Souza" color="pink" />
          <div>
            <strong>Ana Souza</strong>
            <div style={{ color: 'var(--azio-color-text-subtle)' }}>Design</div>
          </div>
        </div>
        <Link href="#perfil">Ver perfil</Link>
      </PopoverContent>
    </Popover>
  ),
};

/** Quando não cabe do lado pedido, vai para o oposto. */
export const Sides: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--azio-space-2)' }}>
      {(
        [
          ['top', 'Em cima'],
          ['bottom', 'Embaixo'],
          ['start', 'Antes'],
          ['end', 'Depois'],
        ] as const
      ).map(([side, label]) => (
        <Popover key={side}>
          <PopoverTrigger>{label}</PopoverTrigger>
          <PopoverContent side={side} align="center" size="sm">
            <PopoverHeader>
              <PopoverTitle>Prazo</PopoverTitle>
              <PopoverDescription>Conta só os dias úteis.</PopoverDescription>
            </PopoverHeader>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  ),
};

/** Quando não usar: se a informação é necessária para preencher um campo, deixe-a à vista. */
export const WhenNotToUse: Story = {
  render: () => (
    <Field>
      <Label>Prazo</Label>
      <Input type="date" />
      <FieldDescription>Conta só os dias úteis.</FieldDescription>
    </Field>
  ),
};
