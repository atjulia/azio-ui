// @vitest-environment node
import { renderToString } from 'react-dom/server';
import { expect, it } from 'vitest';
import * as azio from './index.js';

const {
  Carousel,
  CheckCircle,
  Combobox,
  CommandPalette,
  EmptyState,
  ErrorState,
  FilterChip,
  Kbd,
  List,
  ListRow,
  ListRowButton,
  ListRowDescription,
  ListRowLink,
  ListRowTitle,
  ProgressBar,
  ProgressRing,
  ProgressRings,
  BarChart,
  DonutChart,
  Separator,
  Skeleton,
  SortableList,
  SortableListGroup,
  SortableListRow,
  Stat,
  StatStrip,
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTitle,
  Alert,
  AlertTitle,
  AppShell,
  AppShellBrand,
  AppShellFooter,
  AppShellHeader,
  AppShellMain,
  AppShellNav,
  AppShellSidebar,
  AppShellToggle,
  AppShellUser,
  Avatar,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  Button,
  Calendar,
  Card,
  CardButton,
  CardDescription,
  CardFooter,
  CardHeader,
  CardLink,
  CardMedia,
  CardTitle,
  Checkbox,
  ConfirmDialog,
  ColorPicker,
  DatePicker,
  Dialog,
  DialogActions,
  DialogClose,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  ErrorSummary,
  Field,
  FieldCounter,
  FieldDescription,
  FieldError,
  Fieldset,
  IconButton,
  IconTile,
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
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
  NavGroup,
  NavItem,
  NavSubmenu,
  NumberInput,
  Pagination,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  Radio,
  RadioGroup,
  Select,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerConfirm,
  DrawerDescription,
  DrawerDiscard,
  DrawerFooter,
  DrawerHeader,
  DrawerKeepEditing,
  DrawerTitle,
  Spinner,
  StepProgress,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Tabs,
  Textarea,
  Toaster,
  Tooltip,
} = azio;

/** Each component on the server, without `window` or `document`. Add each new component here. */
const examples: Record<string, React.ReactElement> = {
  AppShell: (
    <AppShell skipLinkLabel="Skip">
      <AppShellSidebar>
        <AppShellHeader>
          <AppShellBrand logo={null}>Acme</AppShellBrand>
          <AppShellToggle label="Sidebar" />
        </AppShellHeader>
        <AppShellNav aria-label="Main">
          <NavGroup label="Work">
            <NavSubmenu icon={null} label="Projects">
              <NavItem href="/a">A</NavItem>
            </NavSubmenu>
          </NavGroup>
          <NavItem href="/" icon={null}>
            Home
          </NavItem>
        </AppShellNav>
        <AppShellFooter>
          <AppShellUser name="Ana">
            <MenuItem>Sign out</MenuItem>
          </AppShellUser>
        </AppShellFooter>
      </AppShellSidebar>
      <AppShellMain>Page</AppShellMain>
    </AppShell>
  ),
  Avatar: <Avatar name="Ana Souza" />,
  IconTile: <IconTile />,
  Card: (
    <Card color="blue">
      <CardMedia />
      <CardHeader>
        <CardTitle>
          <CardLink href="/">Link</CardLink>
        </CardTitle>
        <CardTitle>
          <CardButton>Button</CardButton>
        </CardTitle>
      </CardHeader>
      <CardDescription>Text</CardDescription>
      <CardFooter>Today</CardFooter>
    </Card>
  ),
  Combobox: (
    <>
      <Combobox
        aria-label="City"
        defaultValue="a"
        options={[{ value: 'a', label: 'A' }]}
        emptyMessage="Nothing found."
        resultsMessage={String}
        clearLabel="Clear"
      />
      <Combobox
        multiple
        aria-label="Cities"
        defaultValue={['a']}
        options={[{ value: 'a', label: 'A' }]}
        emptyMessage="Nothing found."
        resultsMessage={String}
        chosenMessage={String}
        removeLabel={(label) => `Remove ${label}`}
        selectAllLabel={String}
        createLabel={String}
        onCreate={() => {}}
      />
    </>
  ),
  Breadcrumb: (
    <Breadcrumb label="You are here">
      <BreadcrumbItem href="/">Home</BreadcrumbItem>
      <BreadcrumbItem current>Website</BreadcrumbItem>
    </Breadcrumb>
  ),
  Pagination: (
    <Pagination
      label="Pages"
      page={5}
      pageCount={12}
      previousLabel="Previous"
      nextLabel="Next"
      getPageLabel={String}
    />
  ),
  Table: (
    <Table caption="Orders">
      <TableHeader>
        <TableRow>
          <TableHeaderCell onSort={() => {}}>Customer</TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Ana</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter />
    </Table>
  ),
  Calendar: <Calendar locale="en-US" previousLabel="Previous" nextLabel="Next" />,
  ColorPicker: (
    <ColorPicker
      openLabel="Choose"
      saturationLabel="Saturation"
      brightnessLabel="Brightness"
      hueLabel="Hue"
      swatchesLabel="Ready-made colors"
      swatches={[{ value: '#a651f0', label: 'Purple' }]}
      defaultValue="#A651F0"
    />
  ),
  DatePicker: (
    <DatePicker
      locale="en-US"
      invalidMessage="Enter a valid date."
      description="Help"
      openLabel="Choose"
      previousLabel="Previous"
      nextLabel="Next"
    />
  ),
  ConfirmDialog: (
    <ConfirmDialog
      open
      title="Delete?"
      confirmLabel="Delete"
      cancelLabel="Cancel"
      onConfirm={() => {}}
    />
  ),
  Popover: (
    <Popover>
      <PopoverTrigger>Filters</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>T</PopoverTitle>
          <PopoverDescription>D</PopoverDescription>
        </PopoverHeader>
        <PopoverFooter>F</PopoverFooter>
        <PopoverClose>Done</PopoverClose>
      </PopoverContent>
    </Popover>
  ),
  Drawer: (
    <Drawer open confirmClose>
      <DrawerHeader>
        <DrawerDescription>Text</DrawerDescription>
        <DrawerTitle>Edit</DrawerTitle>
        <DrawerClose label="Close" />
      </DrawerHeader>
      <DrawerBody>Content</DrawerBody>
      <DrawerFooter>Save</DrawerFooter>
      <DrawerConfirm message="Leave?">
        <DrawerDiscard>Discard</DrawerDiscard>
        <DrawerKeepEditing>Keep</DrawerKeepEditing>
      </DrawerConfirm>
    </Drawer>
  ),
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
      <DialogHeader>
        <DialogTitle>Title</DialogTitle>
      </DialogHeader>
      <DialogDescription>Description</DialogDescription>
      <DialogActions>
        <DialogClose>Close</DialogClose>
      </DialogActions>
    </Dialog>
  ),
  ErrorSummary: (
    <form>
      <ErrorSummary title="Fix" errors={[{ fieldId: 'a', message: 'Required.' }]} submitCount={1} />
      <ErrorSummary title="Fix" />
    </form>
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
      <FieldCounter max={5} message={String} />
      <FieldError>Enter your name.</FieldError>
    </Field>
  ),
  NumberInput: (
    <NumberInput aria-label="Price" locale="pt-BR" currency="BRL" defaultValue={1234.5} />
  ),
  Fieldset: (
    <Fieldset required>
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
        <MenuRadioGroup label="Theme" value="dark" onValueChange={() => {}}>
          <MenuRadioItem value="dark">Dark</MenuRadioItem>
        </MenuRadioGroup>
      </MenuList>
    </Menu>
  ),
  RadioGroup: (
    <RadioGroup defaultValue="a">
      <Legend>Plan</Legend>
      <Radio value="a" />
    </RadioGroup>
  ),
  Carousel: (
    <Carousel title="Templates" previousLabel="Previous" nextLabel="Next">
      <p>One</p>
    </Carousel>
  ),
  CheckCircle: <CheckCircle label="Complete" />,
  CommandPalette: (
    <CommandPalette
      open
      onOpenChange={() => {}}
      groups={[]}
      label="Search"
      emptyMessage="Nothing"
      resultsMessage={String}
    />
  ),
  EmptyState: <EmptyState title="Empty" />,
  ErrorState: <ErrorState title="Error" retryLabel="Try again" onRetry={() => {}} />,
  FilterChip: <FilterChip>Overdue</FilterChip>,
  Kbd: <Kbd>K</Kbd>,
  List: (
    <List>
      <ListRow>
        <ListRowTitle>
          <ListRowLink href="/">A</ListRowLink>
          <ListRowButton>B</ListRowButton>
        </ListRowTitle>
        <ListRowDescription>C</ListRowDescription>
      </ListRow>
    </List>
  ),
  SortableList: (
    <SortableList
      items={[{ id: 'A' }, { id: 'B' }]}
      onChange={() => {}}
      getItemLabel={({ id }) => id}
      renderItem={({ id }) => <SortableListRow>{id}</SortableListRow>}
      labels={{
        move: String,
        moveUp: 'Up',
        moveDown: 'Down',
        moveToTop: 'Top',
        moveToBottom: 'Bottom',
        moved: () => '',
      }}
    />
  ),
  SortableListGroup: (
    <SortableListGroup
      lists={[{ id: 'A', title: 'A', items: [{ id: 'B' }] }]}
      onChange={() => {}}
      getItemLabel={({ id }) => id}
      renderItem={({ id }) => <SortableListRow>{id}</SortableListRow>}
      renderList={(_, rows) => rows}
      labels={{
        move: String,
        moveTo: String,
        moveUp: 'Up',
        moveDown: 'Down',
        moveToTop: 'Top',
        moveToBottom: 'Bottom',
        moved: () => '',
        empty: 'Empty',
      }}
    />
  ),
  ProgressBar: <ProgressBar label="A" value={1} valueText="1%" />,
  ProgressRing: <ProgressRing label="A" value={1} valueText="1%" />,
  BarChart: <BarChart label="A" data={[{ label: 'B', value: 1, valueText: '1' }]} />,
  DonutChart: <DonutChart label="A" data={[{ label: 'B', value: 1, valueText: '1' }]} />,
  ProgressRings: <ProgressRings label="A" data={[{ label: 'B', value: 1, valueText: '1' }]} />,
  Separator: <Separator>or</Separator>,
  Skeleton: <Skeleton />,
  StatStrip: (
    <StatStrip>
      <Stat label="A">1</Stat>
    </StatStrip>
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
    const { type, props } = node as React.ReactElement<{
      children?: unknown;
      renderItem?: (item: { id: string }) => unknown;
    }>;
    used.add(type);
    visit(props.children);
    visit(props.renderItem?.({ id: 'A' }));
  };
  visit(Object.values(examples));

  const missing = Object.entries(azio)
    .filter(([name, value]) => /^[A-Z]/.test(name) && !used.has(value))
    .map(([name]) => name);
  expect(missing).toEqual([]);
});
