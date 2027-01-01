import { act, render, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { axeViolations } from '../test/axe.js';
import { clearToasts } from './components/Toast/toastStore.js';
import {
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
  CardTitle,
  Checkbox,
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
  NumberInput,
  Pagination,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Radio,
  RadioGroup,
  Select,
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
  toast,
  Toaster,
  Tooltip,
} from './index.js';

/** Every component, with the real CSS. Add each new component here. */
function Gallery() {
  return (
    <main style={{ background: 'var(--azio-color-bg-canvas)' }}>
      {(['neutral', 'success', 'warning', 'danger'] as const).map((variant) => (
        <Alert key={variant} variant={variant}>
          <AlertTitle>Title</AlertTitle>
          Message <Badge variant={variant}>Status</Badge>
        </Alert>
      ))}
      <Spinner label="Loading" />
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
          <AccordionTitle>Open</AccordionTitle>
          <AccordionContent>Content</AccordionContent>
        </AccordionItem>
        <AccordionItem>
          <AccordionTitle>Closed</AccordionTitle>
          <AccordionContent>Content</AccordionContent>
        </AccordionItem>
      </Accordion>
      <Tabs defaultValue="a">
        <TabList aria-label="Sections">
          <Tab value="a">Selected</Tab>
          <Tab value="b">Other</Tab>
        </TabList>
        <TabPanel value="a">Panel A</TabPanel>
        <TabPanel value="b">Panel B</TabPanel>
      </Tabs>
      <Tabs defaultValue="a">
        <TabList aria-label="Views" variant="pill">
          <Tab value="a">Preview</Tab>
          <Tab value="b">Code</Tab>
        </TabList>
        <TabPanel value="a">Panel A</TabPanel>
        <TabPanel value="b">Panel B</TabPanel>
      </Tabs>
      <Separator />
      <Separator>or</Separator>
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button loading>Saving</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Delete</Button>
      <ErrorSummary
        title="Fix 1 field to continue"
        errors={[{ fieldId: 'name', message: 'Enter your name.' }]}
        submitCount={1}
      />
      <Field id="name" invalid required>
        <Label>Name</Label>
        <Input placeholder="Your name" />
        <FieldDescription>As on your ID.</FieldDescription>
        <FieldError>Enter your name.</FieldError>
      </Field>
      <Field>
        <Label>Message</Label>
        <Textarea placeholder="Write here" defaultValue="Too long" />
        <FieldCounter max={5} message={(left) => `${left} left`} />
      </Field>
      <Field>
        <Label>Price</Label>
        <NumberInput locale="en-US" currency="USD" defaultValue={10} />
      </Field>
      <Field>
        <Label>Blocked price</Label>
        <NumberInput locale="pt-BR" currency="BRL" defaultValue={10} disabled />
      </Field>
      <Combobox
        multiple
        disabled
        aria-label="Blocked cities"
        defaultValue={['a']}
        options={[{ value: 'a', label: 'Curitiba' }]}
        emptyMessage="Nothing found."
        resultsMessage={String}
        chosenMessage={String}
        removeLabel={String}
      />
      <Field>
        <Label>State</Label>
        <Select placeholder="Select">
          <option value="sc">Santa Catarina</option>
        </Select>
      </Field>
      <Fieldset>
        <Legend>Preferences</Legend>
        <Field orientation="horizontal">
          <Checkbox defaultChecked />
          <Label>News</Label>
        </Field>
        <Field orientation="horizontal">
          <Switch defaultChecked />
          <Label>Compact mode</Label>
        </Field>
      </Fieldset>
      <RadioGroup invalid required>
        <Legend>Plan</Legend>
        <Field orientation="horizontal">
          <Radio value="monthly" />
          <Label>Monthly</Label>
        </Field>
        <FieldError>Choose a plan.</FieldError>
      </RadioGroup>
      <Kanban
        label="Tasks"
        columns={[
          { id: 'a', title: 'To do', cards: [{ id: 'One' }, { id: 'Two' }] },
          { id: 'b', title: 'Done', cards: [] },
        ]}
        onChange={() => {}}
        getCardLabel={({ id }) => id}
        renderCard={({ id }) => id}
        labels={{
          move: (card) => `Move ${card}`,
          moveTo: (column) => `Move to ${column}`,
          moveUp: 'Move up',
          moveDown: 'Move down',
          moved: () => '',
          empty: 'No tasks.',
        }}
      />
      {(['blue', 'cyan', 'teal', 'green', 'orange', 'pink', 'purple'] as const).map((color) => (
        <KanbanCard key={color} color={color}>
          <KanbanCardHeader>Leisure</KanbanCardHeader>
          <KanbanCardTitle>Trip</KanbanCardTitle>
          <StepProgress steps={[{ total: 2, done: 1 }]} />
          <KanbanCardRow variant="subtle" end="By Mar 4">
            1 of 2 tasks
          </KanbanCardRow>
        </KanbanCard>
      ))}
      <Avatar name="Ana Souza" />
      {(['blue', 'cyan', 'teal', 'green', 'orange', 'pink', 'purple'] as const).map((color) => (
        <div key={color} style={{ background: 'var(--azio-color-bg-surface)' }}>
          <Avatar name="Ana Souza" color={color} />
          <IconTile color={color}>A</IconTile>
        </div>
      ))}
      <Card color="green">
        <CardHeader>
          <CardTitle level={2}>
            <CardButton>Website</CardButton>
          </CardTitle>
          <Badge>Draft</Badge>
        </CardHeader>
        <CardDescription>New layout.</CardDescription>
        <CardFooter>Updated today</CardFooter>
      </Card>
      <div role="group" aria-label="Filters">
        <FilterChip defaultPressed count={2}>
          Overdue
        </FilterChip>
        <FilterChip count={2}>Mine</FilterChip>
      </div>
      <List aria-label="Tasks">
        {(['blue', 'cyan', 'teal', 'green', 'orange', 'pink', 'purple'] as const).map((color) => (
          <ListRow
            key={color}
            start={<CheckCircle label={`Complete ${color}`} defaultChecked />}
            meta={<Badge color={color}>{color}</Badge>}
            end={<Kbd>K</Kbd>}
          >
            <ListRowTitle>
              <ListRowButton>Open {color}</ListRowButton>
            </ListRowTitle>
            <ListRowDescription>Website</ListRowDescription>
            <ProgressBar labelHidden label={color} color={color} value={40} valueText="40%" />
          </ListRow>
        ))}
      </List>
      <SortableList
        aria-label="Priorities"
        items={[{ id: 'One' }, { id: 'Two' }, { id: 'Three' }]}
        onChange={() => {}}
        getItemLabel={({ id }) => id}
        renderItem={({ id }) => (
          <SortableListRow start={<CheckCircle label={`Complete ${id}`} />} meta="Today">
            <ListRowTitle>
              <ListRowButton>{id}</ListRowButton>
            </ListRowTitle>
          </SortableListRow>
        )}
        labels={{
          move: (item) => `Move ${item}`,
          moveUp: 'Move up',
          moveDown: 'Move down',
          moveToTop: 'Move to the top',
          moveToBottom: 'Move to the bottom',
          moved: () => '',
        }}
      />
      <SortableListGroup
        lists={[
          { id: 'plan', title: 'Plan', items: [{ id: 'Four' }] },
          { id: 'build', title: 'Build', items: [] },
        ]}
        onChange={() => {}}
        getItemLabel={({ id }) => id}
        renderItem={({ id }) => (
          <SortableListRow>
            <ListRowTitle>{id}</ListRowTitle>
          </SortableListRow>
        )}
        renderList={({ title }, rows) => (
          <section aria-label={title}>
            <h3>{title}</h3>
            {rows}
          </section>
        )}
        labels={{
          move: (item) => `Move ${item}`,
          moveTo: (list) => `Move to ${list}`,
          moveUp: 'Move up',
          moveDown: 'Move down',
          moveToTop: 'Move to the top',
          moveToBottom: 'Move to the bottom',
          moved: () => '',
          empty: 'No tasks.',
        }}
      />
      <ProgressBar label="Storage" value={40} valueText="40%" />
      <ProgressRing label="Website" value={40} valueText="40%">
        40%
      </ProgressRing>
      <BarChart
        label="Sleep"
        color="teal"
        data={Array.from({ length: 20 }, (_, day) => ({
          label: `Day ${day}`,
          value: day,
          valueText: `${day} hours`,
        }))}
      />
      <BarChart label="Orders" hideValues data={[{ label: 'Mon', value: 1, valueText: '1' }]} />
      {(['list', 'cards', 'hidden'] as const).map((legend) => (
        <DonutChart
          key={legend}
          label={`Storage as ${legend}`}
          legend={legend}
          data={[
            { label: 'Photos', value: 48, valueText: '48 GB' },
            { label: 'Apps', value: 24, max: 30, valueText: '24 GB' },
          ]}
        >
          72 GB
        </DonutChart>
      ))}
      <ProgressRings label="Goals" data={[{ label: 'Move', value: 40, valueText: '40%' }]} />
      <StatStrip>
        <Stat label="Tasks" description="4 this week">
          12
        </Stat>
        <Stat label="Deadline">Mar 12</Stat>
      </StatStrip>
      <EmptyState level={2} title="No tasks yet" description="Create one." />
      <ErrorState
        level={2}
        title="Could not load"
        description="Check your connection."
        retryLabel="Try again"
        onRetry={() => {}}
      />
      <Skeleton />
      <Carousel title="Templates" previousLabel="Previous" nextLabel="Next">
        {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((name) => (
          <Card key={name}>{name}</Card>
        ))}
      </Carousel>
      <Breadcrumb label="You are here">
        <BreadcrumbItem href="#home">Home</BreadcrumbItem>
        <BreadcrumbItem current>Website</BreadcrumbItem>
      </Breadcrumb>
      {(['outline', 'plain'] as const).map((variant) => (
        <Table key={variant} caption={`Orders ${variant}`} variant={variant}>
          <TableHeader>
            <TableRow>
              <TableHeaderCell labelHidden>Select</TableHeaderCell>
              <TableHeaderCell sort="ascending" onSort={() => {}}>
                Customer
              </TableHeaderCell>
              <TableHeaderCell align="end" onSort={() => {}}>
                Total
              </TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow selected>
              <TableCell>
                <Checkbox aria-label="Select Ana" defaultChecked />
              </TableCell>
              <TableHeaderCell scope="row">Ana</TableHeaderCell>
              <TableCell align="end">$120.00</TableCell>
            </TableRow>
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={3}>Total</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      ))}
      <Pagination
        label="Pages of orders"
        page={1}
        pageCount={12}
        previousLabel="Previous"
        nextLabel="Next"
        getPageLabel={(page) => `Page ${page}`}
      />
    </main>
  );
}

describe.each(['light', 'dark'])('accessibility in the %s theme, with contrast', (theme) => {
  it('components on the page', async () => {
    document.documentElement.dataset['theme'] = theme;
    const { container } = render(<Gallery />);
    expect(await axeViolations(container, { contrast: true })).toEqual([]);
  });

  it('open dialog', async () => {
    document.documentElement.dataset['theme'] = theme;
    const { container } = render(
      <Dialog open>
        <DialogHeader>
          <DialogTitle>Delete project?</DialogTitle>
          <DialogClose label="Close" />
        </DialogHeader>
        <DialogDescription>This action cannot be undone.</DialogDescription>
        <DialogActions>
          <DialogClose>Cancel</DialogClose>
          <Button variant="danger">Delete</Button>
        </DialogActions>
      </Dialog>,
    );
    expect(await axeViolations(container, { contrast: true })).toEqual([]);
  });

  it('open menu and tooltip', async () => {
    document.documentElement.dataset['theme'] = theme;
    const { container } = render(
      <main style={{ padding: 80 }}>
        <Menu>
          <Tooltip content="Project options">
            <MenuTrigger>Actions</MenuTrigger>
          </Tooltip>
          <MenuList>
            <MenuItem>Rename</MenuItem>
            <MenuItem disabled>Move</MenuItem>
            <MenuSeparator />
            <MenuRadioGroup label="Theme" value="dark" onValueChange={() => {}}>
              <MenuRadioItem value="light">Light</MenuRadioItem>
              <MenuRadioItem value="dark">Dark</MenuRadioItem>
            </MenuRadioGroup>
            <MenuSeparator />
            <MenuItem variant="danger">Delete</MenuItem>
          </MenuList>
        </Menu>
      </main>,
    );
    const floating = Array.from(container.querySelectorAll<HTMLElement>('[popover]'));
    for (const element of floating) element.showPopover();
    expect(await axeViolations(container, { contrast: true })).toEqual([]);
  });

  it('open popover', async () => {
    document.documentElement.dataset['theme'] = theme;
    const { container } = render(
      <main style={{ padding: 80 }}>
        <Popover>
          <PopoverTrigger>Filters</PopoverTrigger>
          <PopoverContent>
            Text <Link href="#help">help</Link>
          </PopoverContent>
        </Popover>
      </main>,
    );
    container.querySelector<HTMLElement>('[popover]')!.showPopover();
    expect(await axeViolations(container, { contrast: true })).toEqual([]);
  });

  it('color picker, with its panel open', async () => {
    document.documentElement.dataset['theme'] = theme;
    const labels = {
      openLabel: 'Choose a color',
      saturationLabel: 'Saturation',
      brightnessLabel: 'Brightness',
      hueLabel: 'Hue',
      swatchesLabel: 'Ready-made colors',
      swatches: [
        { value: '#a651f0', label: 'Purple' },
        { value: '#fff3b0', label: 'Light yellow' },
      ],
    };
    const { container } = render(
      <main>
        <ColorPicker {...labels} aria-label="Empty" />
        <ColorPicker {...labels} aria-label="Blocked" disabled defaultValue="#a651f0" />
        <ColorPicker {...labels} aria-label="Fixed" readOnly defaultValue="#a651f0" />
        <ColorPicker {...labels} aria-label="Color" defaultValue="#a651f0" />
      </main>,
    );
    await userEvent.click(container.querySelectorAll('.azio-color-picker__opener')[2]!);
    await expect.poll(() => container.querySelector('[type="radio"]:checked')).toBeVisible();
    expect(await axeViolations(container, { contrast: true })).toEqual([]);
  });

  it('calendar, and date picker with its calendar open', async () => {
    document.documentElement.dataset['theme'] = theme;
    const labels = { locale: 'en-US', previousLabel: 'Previous month', nextLabel: 'Next month' };
    const { container } = render(
      <main>
        <DatePicker
          {...labels}
          aria-label="Due date"
          openLabel="Choose a date"
          defaultValue="2026-12-09"
          invalidMessage="Enter a valid date."
        />
        <Card style={{ marginBlockStart: 400 }}>
          <DatePicker
            {...labels}
            aria-label="Start date"
            openLabel="Choose the start"
            invalidMessage="Enter a valid date."
            description="A working day."
          />
          <Calendar {...labels} defaultValue="2026-12-09" min="2026-12-03" />
        </Card>
      </main>,
    );
    // Asks for the validation, which shows the message.
    const start = container.querySelectorAll<HTMLInputElement>('.azio-date-picker .azio-input')[1]!;
    await userEvent.type(start, '40');
    act(() => start.blur());
    expect(start).toHaveAccessibleDescription('A working day. Enter a valid date.');
    await act(async () => container.querySelector<HTMLElement>('[popover]')!.showPopover());
    expect(container.querySelectorAll('table')).toHaveLength(2);
    expect(await axeViolations(container, { contrast: true })).toEqual([]);
  });

  it('open combobox', async () => {
    document.documentElement.dataset['theme'] = theme;
    const { container } = render(
      <main>
        <Combobox
          aria-label="City"
          defaultValue="a"
          options={[
            { label: 'South', options: [{ value: 'a', label: 'Curitiba', description: 'Paraná' }] },
            { label: 'North', options: [{ value: 'b', label: 'Belém', description: 'Pará' }] },
          ]}
          emptyMessage="Nothing found."
          resultsMessage={String}
          loadingMessage="Searching"
          clearLabel="Clear"
        />
      </main>,
    );
    await act(async () => container.querySelector('input')!.click());
    expect(container.querySelector(':popover-open [data-active]')).not.toBeNull();
    expect(await axeViolations(container, { contrast: true })).toEqual([]);
  });

  it('open combobox with multiple', async () => {
    document.documentElement.dataset['theme'] = theme;
    const { container } = render(
      <main>
        <Combobox
          multiple
          aria-label="Cities"
          defaultValue={['a', 'b']}
          chosenMessage={String}
          removeLabel={(label) => `Remove ${label}`}
          options={[
            { label: 'South', options: [{ value: 'a', label: 'Curitiba', description: 'Paraná' }] },
            { label: 'North', options: [{ value: 'b', label: 'Belém', description: 'Pará' }] },
          ]}
          emptyMessage="Nothing found."
          resultsMessage={String}
          loadingMessage="Searching"
          clearLabel="Clear"
        />
      </main>,
    );
    await userEvent.click(container.querySelector('input')!);
    await userEvent.keyboard('{ArrowDown}');
    expect(container.querySelector(':popover-open [data-active]')).not.toBeNull();
    expect(await axeViolations(container, { contrast: true })).toEqual([]);
  });

  it.each([
    ['all of them', { selectAllLabel: String }],
    ['the limit', { max: 1, maxMessage: 'Up to 1.' }],
    ['the item that creates', { createLabel: String, onCreate: () => {}, value: ['a'] }],
  ])('open combobox with %s', async (_, props) => {
    document.documentElement.dataset['theme'] = theme;
    const { container } = render(
      <main>
        <Combobox
          multiple
          aria-label="Cities"
          defaultValue={['a']}
          chosenMessage={String}
          removeLabel={(label) => `Remove ${label}`}
          options={['a', 'b', 'c'].map((value) => ({ value, label: `City ${value}` }))}
          emptyMessage="Nothing found."
          resultsMessage={String}
          {...props}
        />
      </main>,
    );
    await userEvent.click(container.querySelector('input')!);
    await userEvent.keyboard('city');
    expect(container.querySelectorAll(':popover-open [role="option"]').length).toBeGreaterThan(2);
    expect(await axeViolations(container, { contrast: true })).toEqual([]);
  });

  it('errors of a group and of the form', async () => {
    document.documentElement.dataset['theme'] = theme;
    const { container } = render(
      <form style={{ background: 'var(--azio-color-bg-canvas)' }}>
        <ErrorSummary title={(count) => `Fix ${count}`} />
        <Fieldset required>
          <Legend>Channels</Legend>
          <Field orientation="horizontal">
            <Checkbox name="channel" />
            <Label>Email</Label>
          </Field>
          <FieldError when="missing">Choose at least one.</FieldError>
        </Fieldset>
        <Field required>
          <Label>Price</Label>
          <NumberInput locale="en-US" currency="USD" />
          <FieldError when="missing">Enter the price.</FieldError>
        </Field>
        <Button type="submit">Save</Button>
      </form>,
    );
    await userEvent.click(container.querySelector('button')!);
    await expect.poll(() => container.querySelectorAll('.azio-error-summary a')).toHaveLength(2);
    expect(await axeViolations(container, { contrast: true })).toEqual([]);
  });

  it('open command palette', async () => {
    document.documentElement.dataset['theme'] = theme;
    const { container } = render(
      <CommandPalette
        open
        onOpenChange={() => {}}
        label="Search"
        placeholder="Type to search"
        emptyMessage="Nothing found."
        resultsMessage={String}
        footer={<Kbd>Esc</Kbd>}
        groups={[
          {
            id: 'pages',
            label: 'Pages',
            items: [
              { id: 'a', label: 'Home', description: 'Start', shortcut: 'H', onSelect: () => {} },
              { id: 'b', label: 'Settings', description: 'Account', onSelect: () => {} },
            ],
          },
        ]}
      />,
    );
    expect(await axeViolations(container, { contrast: true })).toEqual([]);
  });

  it('visible toasts', async () => {
    document.documentElement.dataset['theme'] = theme;
    const { container } = render(<Toaster label="Notifications" closeLabel="Close" />);
    act(() => {
      toast('Link copied.', { action: { label: 'Undo', onClick: () => {} } });
      toast('Changes saved.', { variant: 'success' });
      toast('No connection.', { variant: 'warning' });
    });
    expect(await axeViolations(container, { contrast: true })).toEqual([]);
    act(clearToasts);
  });

  it('visible toasts in a dialog', async () => {
    document.documentElement.dataset['theme'] = theme;
    const { container } = render(
      <>
        <Toaster label="Notifications" closeLabel="Close" />
        <Dialog open>
          <DialogTitle>Task</DialogTitle>
        </Dialog>
      </>,
    );
    act(() => void toast('Link copied.', { action: { label: 'Undo', onClick: () => {} } }));
    await waitFor(() => expect(container.querySelector('dialog .azio-toast')).not.toBeNull());
    expect(await axeViolations(container, { contrast: true })).toEqual([]);
    act(clearToasts);
  });
});
