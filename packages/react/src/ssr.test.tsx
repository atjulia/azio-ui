// @vitest-environment node
import { renderToString } from 'react-dom/server';
import { expect, it } from 'vitest';
import * as azio from './index.js';

const {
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
  Toaster,
  Tooltip,
} = azio;

/** Cada componente no servidor, sem `window` nem `document`. Inclua aqui cada componente novo. */
const examples: Record<string, React.ReactElement> = {
  Accordion: (
    <Accordion exclusive>
      <AccordionItem open>
        <AccordionTitle>Título</AccordionTitle>
        <AccordionContent>Conteúdo</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
  Alert: (
    <Alert variant="warning">
      <AlertTitle>Título</AlertTitle>
    </Alert>
  ),
  Badge: <Badge>Pago</Badge>,
  Button: <Button loading>Salvar</Button>,
  Dialog: (
    <Dialog open>
      <DialogTitle>Título</DialogTitle>
      <DialogDescription>Descrição</DialogDescription>
      <DialogActions>
        <DialogClose>Fechar</DialogClose>
      </DialogActions>
    </Dialog>
  ),
  ErrorSummary: (
    <ErrorSummary
      title="Corrija"
      errors={[{ fieldId: 'a', message: 'Informe.' }]}
      submitCount={1}
    />
  ),
  IconButton: <IconButton label="Close" />,
  InputGroup: (
    <InputGroup>
      <Input aria-label="Search" />
    </InputGroup>
  ),
  Link: <Link href="/help">Help</Link>,
  Field: (
    <Field invalid required>
      <Label>Nome</Label>
      <Input />
      <FieldDescription>Ajuda</FieldDescription>
      <FieldError>Informe o nome.</FieldError>
    </Field>
  ),
  Fieldset: (
    <Fieldset>
      <Legend>Grupo</Legend>
      <Checkbox indeterminate />
      <Switch defaultChecked />
      <Textarea />
      <Select placeholder="Selecione" />
    </Fieldset>
  ),
  KanbanCard: (
    <KanbanCard color="cyan">
      <KanbanCardHeader>Lazer</KanbanCardHeader>
      <KanbanCardTitle>Viagem</KanbanCardTitle>
      <StepProgress steps={[{ total: 2, done: 1 }]} />
      <KanbanCardRow variant="subtle" end="Até 4 mar">
        1 de 2 tarefas
      </KanbanCardRow>
    </KanbanCard>
  ),
  StepProgress: <StepProgress label="1 de 2 tarefas" steps={[{ total: 2, done: 1 }]} />,
  Kanban: (
    <Kanban
      label="Tarefas"
      columns={[{ id: 'a', title: 'A fazer', cards: [{ id: '1' }] }]}
      onChange={() => {}}
      getCardLabel={({ id }) => id}
      renderCard={({ id }) => id}
      labels={{
        move: String,
        moveTo: String,
        moveUp: 'Cima',
        moveDown: 'Baixo',
        moved: () => '',
        empty: 'Vazia',
      }}
    />
  ),
  Menu: (
    <Menu>
      <MenuTrigger>Ações</MenuTrigger>
      <MenuList>
        <MenuItem>Item</MenuItem>
        <MenuSeparator />
      </MenuList>
    </Menu>
  ),
  RadioGroup: (
    <RadioGroup defaultValue="a">
      <Legend>Plano</Legend>
      <Radio value="a" />
    </RadioGroup>
  ),
  Spinner: <Spinner label="Carregando" />,
  Tabs: (
    <Tabs defaultValue="a">
      <TabList>
        <Tab value="a">A</Tab>
      </TabList>
      <TabPanel value="a">Painel</TabPanel>
    </Tabs>
  ),
  Toaster: <Toaster label="Notificações" closeLabel="Fechar" />,
  Tooltip: (
    <Tooltip content="Dica">
      <button>Salvar</button>
    </Tooltip>
  ),
};

it.each(Object.entries(examples))('%s renderiza no servidor', (_, element) => {
  expect(typeof document).toBe('undefined');
  expect(renderToString(element)).toContain('azio-');
});

it('todo componente exportado está nos exemplos', () => {
  const used = new Set<unknown>();
  const visit = (node: unknown): void => {
    if (Array.isArray(node)) return node.forEach(visit);
    if (typeof node !== 'object' || node === null || !('props' in node)) return;
    const { type, props } = node as React.ReactElement<{ children?: unknown }>;
    used.add(type);
    visit(props.children);
  };
  visit(Object.values(examples));

  const missing = Object.entries(azio)
    .filter(([name, value]) => /^[A-Z]/.test(name) && !used.has(value))
    .map(([name]) => name);
  expect(missing).toEqual([]);
});
