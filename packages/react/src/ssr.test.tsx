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

/** Each component on the server, without `window` or `document`. Add each new component here. */
const examples: Record<string, React.ReactElement> = {
  Accordion: (
    <Accordion exclusive>
      <AccordionItem open>
        <AccordionTitle>Title</AccordionTitle>
        <AccordionContent>Content</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
  Alert: (
    <Alert variant="warning">
      <AlertTitle>Title</AlertTitle>
    </Alert>
  ),
  Badge: <Badge>Paid</Badge>,
  Button: <Button loading>Save</Button>,
  Dialog: (
    <Dialog open>
      <DialogTitle>Title</DialogTitle>
      <DialogDescription>Description</DialogDescription>
      <DialogActions>
        <DialogClose>Close</DialogClose>
      </DialogActions>
    </Dialog>
  ),
  ErrorSummary: (
    <ErrorSummary title="Fix" errors={[{ fieldId: 'a', message: 'Required.' }]} submitCount={1} />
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
      <Label>Name</Label>
      <Input />
      <FieldDescription>Help</FieldDescription>
      <FieldError>Enter your name.</FieldError>
    </Field>
  ),
  Fieldset: (
    <Fieldset>
      <Legend>Group</Legend>
      <Checkbox indeterminate />
      <Switch defaultChecked />
      <Textarea />
      <Select placeholder="Select" />
    </Fieldset>
  ),
  KanbanCard: (
    <KanbanCard color="cyan">
      <KanbanCardHeader>Leisure</KanbanCardHeader>
      <KanbanCardTitle>Trip</KanbanCardTitle>
      <StepProgress steps={[{ total: 2, done: 1 }]} />
      <KanbanCardRow variant="subtle" end="By Mar 4">
        1 of 2 tasks
      </KanbanCardRow>
    </KanbanCard>
  ),
  StepProgress: <StepProgress label="1 of 2 tasks" steps={[{ total: 2, done: 1 }]} />,
  Kanban: (
    <Kanban
      label="Tasks"
      columns={[{ id: 'a', title: 'To do', cards: [{ id: '1' }] }]}
      onChange={() => {}}
      getCardLabel={({ id }) => id}
      renderCard={({ id }) => id}
      labels={{
        move: String,
        moveTo: String,
        moveUp: 'Up',
        moveDown: 'Down',
        moved: () => '',
        empty: 'Empty',
      }}
    />
  ),
  Menu: (
    <Menu>
      <MenuTrigger>Actions</MenuTrigger>
      <MenuList>
        <MenuItem>Item</MenuItem>
        <MenuSeparator />
      </MenuList>
    </Menu>
  ),
  RadioGroup: (
    <RadioGroup defaultValue="a">
      <Legend>Plan</Legend>
      <Radio value="a" />
    </RadioGroup>
  ),
  Spinner: <Spinner label="Loading" />,
  Tabs: (
    <Tabs defaultValue="a">
      <TabList>
        <Tab value="a">A</Tab>
      </TabList>
      <TabPanel value="a">Panel</TabPanel>
    </Tabs>
  ),
  Toaster: <Toaster label="Notifications" closeLabel="Close" />,
  Tooltip: (
    <Tooltip content="Tip">
      <button>Save</button>
    </Tooltip>
  ),
};

it.each(Object.entries(examples))('%s renders on the server', (_, element) => {
  expect(typeof document).toBe('undefined');
  expect(renderToString(element)).toContain('azio-');
});

it('every exported component is in the examples', () => {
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
