import { act, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../test/axe.js';
import { clearToasts } from './components/Toast/toastStore.js';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTitle,
  Alert,
  AlertTitle,
  Badge,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogClose,
  DialogDescription,
  DialogTitle,
  ErrorSummary,
  Field,
  FieldDescription,
  FieldError,
  Fieldset,
  IconButton,
  Input,
  InputGroup,
  Kanban,
  KanbanCard,
  KanbanCardHeader,
  KanbanCardRow,
  KanbanCardTitle,
  Label,
  Link,
  Legend,
  Menu,
  MenuItem,
  MenuList,
  MenuSeparator,
  MenuTrigger,
  Radio,
  RadioGroup,
  Select,
  Spinner,
  StepProgress,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Textarea,
  toast,
  Toaster,
  Tooltip,
} from './index.js';

/** Todos os componentes, com o CSS real. Inclua aqui cada componente novo. */
function Gallery() {
  return (
    <main style={{ background: 'var(--azio-color-bg-canvas)' }}>
      {(['neutral', 'success', 'warning', 'danger'] as const).map((variant) => (
        <Alert key={variant} variant={variant}>
          <AlertTitle>Título</AlertTitle>
          Mensagem <Badge variant={variant}>Situação</Badge>
        </Alert>
      ))}
      <Spinner label="Carregando" />
      <p>
        See the <Link href="#help">help</Link> page.
      </p>
      <InputGroup>
        <svg width="16" height="16" aria-hidden="true" />
        <Input aria-label="Search with clear" />
        <IconButton size="sm" label="Clear">
          <svg width="16" height="16" aria-hidden="true" />
        </IconButton>
      </InputGroup>
      {(['card', 'chip', 'segmented'] as const).map((variant) => (
        <RadioGroup key={variant} variant={variant} defaultValue="a">
          <Legend>{variant}</Legend>
          {['a', 'b'].map((value) => (
            <Field key={value}>
              <Radio value={value} />
              <Label>
                {variant} {value}
              </Label>
            </Field>
          ))}
        </RadioGroup>
      ))}
      <Accordion>
        <AccordionItem open>
          <AccordionTitle>Aberto</AccordionTitle>
          <AccordionContent>Conteúdo</AccordionContent>
        </AccordionItem>
        <AccordionItem>
          <AccordionTitle>Fechado</AccordionTitle>
          <AccordionContent>Conteúdo</AccordionContent>
        </AccordionItem>
      </Accordion>
      <Tabs defaultValue="a">
        <TabList aria-label="Seções">
          <Tab value="a">Selecionada</Tab>
          <Tab value="b">Outra</Tab>
        </TabList>
        <TabPanel value="a">Painel A</TabPanel>
        <TabPanel value="b">Painel B</TabPanel>
      </Tabs>
      <Button>Primário</Button>
      <Button variant="secondary">Secundário</Button>
      <Button loading>Salvando</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Excluir</Button>
      <ErrorSummary
        title="Corrija 1 campo para continuar"
        errors={[{ fieldId: 'nome', message: 'Informe o nome.' }]}
        submitCount={1}
      />
      <Field id="nome" invalid required>
        <Label>Nome</Label>
        <Input placeholder="Seu nome" />
        <FieldDescription>Como no documento.</FieldDescription>
        <FieldError>Informe o nome.</FieldError>
      </Field>
      <Field>
        <Label>Mensagem</Label>
        <Textarea placeholder="Escreva aqui" />
      </Field>
      <Field>
        <Label>Estado</Label>
        <Select placeholder="Selecione">
          <option value="sc">Santa Catarina</option>
        </Select>
      </Field>
      <Fieldset>
        <Legend>Preferências</Legend>
        <Field orientation="horizontal">
          <Checkbox defaultChecked />
          <Label>Novidades</Label>
        </Field>
        <Field orientation="horizontal">
          <Switch defaultChecked />
          <Label>Modo compacto</Label>
        </Field>
      </Fieldset>
      <RadioGroup invalid required>
        <Legend>Plano</Legend>
        <Field orientation="horizontal">
          <Radio value="mensal" />
          <Label>Mensal</Label>
        </Field>
        <FieldError>Escolha um plano.</FieldError>
      </RadioGroup>
      <Kanban
        label="Tarefas"
        columns={[
          { id: 'a', title: 'A fazer', cards: [{ id: 'Um' }, { id: 'Dois' }] },
          { id: 'b', title: 'Feito', cards: [] },
        ]}
        onChange={() => {}}
        getCardLabel={({ id }) => id}
        renderCard={({ id }) => id}
        labels={{
          move: (card) => `Mover ${card}`,
          moveTo: (column) => `Mover para ${column}`,
          moveUp: 'Mover para cima',
          moveDown: 'Mover para baixo',
          moved: () => '',
          empty: 'Nenhuma tarefa.',
        }}
      />
      {(['blue', 'cyan', 'teal', 'green', 'orange', 'pink'] as const).map((color) => (
        <KanbanCard key={color} color={color}>
          <KanbanCardHeader>Lazer</KanbanCardHeader>
          <KanbanCardTitle>Viagem</KanbanCardTitle>
          <StepProgress steps={[{ total: 2, done: 1 }]} />
          <KanbanCardRow variant="subtle" end="Até 4 mar">
            1 de 2 tarefas
          </KanbanCardRow>
        </KanbanCard>
      ))}
    </main>
  );
}

describe.each(['light', 'dark'])('acessibilidade no tema %s, com contraste', (theme) => {
  it('componentes na página', async () => {
    document.documentElement.dataset['theme'] = theme;
    const { container } = render(<Gallery />);
    expect(await axeViolations(container, { contrast: true })).toEqual([]);
  });

  it('diálogo aberto', async () => {
    document.documentElement.dataset['theme'] = theme;
    const { container } = render(
      <Dialog open>
        <DialogTitle>Excluir projeto?</DialogTitle>
        <DialogDescription>Esta ação não pode ser desfeita.</DialogDescription>
        <DialogActions>
          <DialogClose>Cancelar</DialogClose>
          <Button variant="danger">Excluir</Button>
        </DialogActions>
      </Dialog>,
    );
    expect(await axeViolations(container, { contrast: true })).toEqual([]);
  });

  it('menu e tooltip abertos', async () => {
    document.documentElement.dataset['theme'] = theme;
    const { container } = render(
      <main style={{ padding: 80 }}>
        <Menu>
          <Tooltip content="Opções do projeto">
            <MenuTrigger>Ações</MenuTrigger>
          </Tooltip>
          <MenuList>
            <MenuItem>Renomear</MenuItem>
            <MenuItem disabled>Mover</MenuItem>
            <MenuSeparator />
            <MenuItem variant="danger">Excluir</MenuItem>
          </MenuList>
        </Menu>
      </main>,
    );
    const floating = Array.from(container.querySelectorAll<HTMLElement>('[popover]'));
    for (const element of floating) element.showPopover();
    expect(await axeViolations(container, { contrast: true })).toEqual([]);
  });

  it('toasts à vista', async () => {
    document.documentElement.dataset['theme'] = theme;
    const { container } = render(<Toaster label="Notificações" closeLabel="Fechar" />);
    act(() => {
      toast('Link copiado.', { action: { label: 'Desfazer', onClick: () => {} } });
      toast('Alterações salvas.', { variant: 'success' });
      toast('Sem conexão.', { variant: 'warning' });
    });
    expect(await axeViolations(container, { contrast: true })).toEqual([]);
    act(clearToasts);
  });
});
