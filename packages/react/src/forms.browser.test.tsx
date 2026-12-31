import { act, render, screen } from '@testing-library/react';
import type { FormEvent, ReactElement, ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { axeViolations } from '../test/axe.js';
import { animationsSettled } from '../test/motion.js';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTitle,
  Checkbox,
  ColorPicker,
  Combobox,
  DatePicker,
  ErrorSummary,
  Field,
  FieldError,
  Fieldset,
  Input,
  Label,
  Legend,
  NumberInput,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Textarea,
} from './index.js';

const colors = {
  openLabel: 'Choose a color',
  saturationLabel: 'Saturation',
  brightnessLabel: 'Brightness',
  hueLabel: 'Hue',
};

/** What every control has to do in a form, whatever it is made of. */
interface Control {
  /** Without its `Field`, to be put in other places. */
  control: (filled?: boolean) => ReactElement;
  fill: (element: HTMLElement) => Promise<void>;
  sent: string;
  /** What an empty one sends. */
  empty?: string;
}

const search = {
  name: 'x',
  options: [
    { value: 'a', label: 'Alpha' },
    { value: 'b', label: 'Beta' },
  ],
  emptyMessage: 'Nothing found.',
  resultsMessage: String,
  clearLabel: 'Clear',
};
const type = (text: string) => (element: HTMLElement) => userEvent.type(element, text);
const click = (element: HTMLElement) => userEvent.click(element);

const controls: Record<string, Control> = {
  Input: {
    control: (filled) => <Input name="x" defaultValue={filled ? 'a' : ''} />,
    fill: type('a'),
    sent: 'a',
    empty: '',
  },
  Textarea: {
    control: (filled) => <Textarea name="x" defaultValue={filled ? 'a' : ''} />,
    fill: type('a'),
    sent: 'a',
    empty: '',
  },
  Select: {
    control: (filled) => (
      <Select name="x" placeholder="Choose one" defaultValue={filled ? 'a' : ''}>
        <option value="a">Alpha</option>
      </Select>
    ),
    fill: (element) => userEvent.selectOptions(element, 'a'),
    sent: 'a',
    empty: '',
  },
  Combobox: {
    control: (filled) => <Combobox {...search} defaultValue={filled ? 'a' : ''} />,
    // With the mouse, the field changes without an event of its own.
    fill: async (element) => {
      await userEvent.click(element);
      await userEvent.click(screen.getByRole('option', { name: 'Alpha' }));
    },
    sent: 'a',
    empty: '',
  },
  'Combobox multiple': {
    control: (filled) => (
      <Combobox
        {...search}
        multiple
        removeLabel={(label) => `Remove ${label}`}
        chosenMessage={String}
        defaultValue={filled ? ['a'] : []}
      />
    ),
    fill: async (element) => {
      await userEvent.click(element);
      await userEvent.click(screen.getByRole('option', { name: 'Alpha' }));
      await userEvent.keyboard('{Escape}');
    },
    sent: 'a',
  },
  DatePicker: {
    control: (filled) => (
      <DatePicker
        name="x"
        locale="en-US"
        openLabel="Choose a date"
        previousLabel="Previous month"
        nextLabel="Next month"
        invalidMessage="Enter a valid date."
        defaultValue={filled ? '2026-12-29' : ''}
      />
    ),
    fill: type('12292026'),
    sent: '2026-12-29',
    empty: '',
  },
  NumberInput: {
    control: (filled) => (
      <NumberInput name="x" locale="pt-BR" decimals={2} defaultValue={filled ? 1234.5 : null} />
    ),
    fill: type('1234,5'),
    sent: '1234.5',
    empty: '',
  },
  ColorPicker: {
    control: (filled) => (
      <ColorPicker {...colors} name="x" defaultValue={filled ? '#a651f0' : ''} />
    ),
    fill: type('A651F0'),
    sent: '#a651f0',
    empty: '',
  },
  Checkbox: {
    control: (filled) => <Checkbox name="x" defaultChecked={filled} />,
    fill: click,
    sent: 'on',
  },
  Switch: {
    control: (filled) => <Switch name="x" defaultChecked={filled} />,
    fill: click,
    sent: 'on',
  },
  RadioGroup: {
    control: (filled) => (
      <RadioGroup name="x" required defaultValue={filled ? 'a' : undefined!}>
        <Legend>Name</Legend>
        {['a', 'b'].map((value) => (
          <Field key={value} orientation="horizontal">
            <Radio value={value} />
            <Label>{value}</Label>
          </Field>
        ))}
        <FieldError when="missing">This is missing.</FieldError>
      </RadioGroup>
    ),
    fill: click,
    sent: 'a',
  },
};

const isGroup = (name: string) => name === 'RadioGroup';
const form = () => screen.getByRole<HTMLFormElement>('form');
const sent = () => new FormData(form()).getAll('x');
const main = () =>
  form().querySelector<HTMLInputElement>('input:not([type="hidden"]), select, textarea')!;
/** Who has the state and the description: in a group, not each option. */
const owner = () => main().closest<HTMLElement>('[role="radiogroup"]') ?? main();
const send = () => userEvent.click(screen.getByRole('button', { name: 'Send' }));
/**
 * The balloon of Firefox only goes away when the field loses the focus, and not when it is removed. Left
 * open, it takes the clicks of the next tests.
 */
const closeBalloon = () => act(() => main().blur());

function Form({ children, onSubmit }: { children: ReactNode; onSubmit?: () => void }) {
  return (
    <form
      aria-label="Form"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        onSubmit?.();
      }}
    >
      {children}
      <button>Send</button>
    </form>
  );
}

const required = (name: string, control: ReactElement) =>
  isGroup(name) ? (
    control
  ) : (
    <Field required>
      <Label>Name</Label>
      {control}
      <FieldError when="missing">This is missing.</FieldError>
    </Field>
  );

describe.each(Object.entries(controls))('%s in a form', (name, { control, fill, ...expected }) => {
  it('when required, says what is missing, and stops saying it when it is there', async () => {
    const onSubmit = vi.fn();
    render(<Form onSubmit={onSubmit}>{required(name, control())}</Form>);
    // Only passing through is not a mistake.
    act(() => main().focus());
    act(() => main().blur());
    expect(owner()).not.toHaveAttribute('aria-invalid', 'true');

    await send();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(main()).toHaveFocus();
    expect(owner()).toHaveAttribute('aria-invalid', 'true');
    expect(owner()).toHaveAccessibleDescription('This is missing.');
    await animationsSettled();
    expect(screen.getByText('This is missing.')).toBeVisible();

    await fill(main());
    expect(owner()).not.toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByText('This is missing.')).not.toBeInTheDocument();
    expect(sent()).toEqual([expected.sent]);
    await send();
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('goes back to the start when the form is reset, without the error', async () => {
    render(<Form>{required(name, control())}</Form>);
    await send();
    act(() => form().reset());
    expect(screen.queryByText('This is missing.')).not.toBeInTheDocument();
    await fill(main());
    act(() => form().reset());
    expect(sent()).toEqual(expected.empty === undefined ? [] : [expected.empty]);
  });

  it.each<[string, (control: ReactElement) => ReactElement]>([
    ['its Field', (control) => <Field disabled>{control}</Field>],
    [
      'a Fieldset',
      (control) => (
        <Fieldset disabled>
          <Field>{control}</Field>
        </Fieldset>
      ),
    ],
    ['a Fieldset, without a Field', (control) => <Fieldset disabled>{control}</Fieldset>],
    [
      'a Fieldset around another',
      (control) => (
        <Fieldset disabled>
          <Fieldset>
            <Field disabled={false}>{control}</Field>
          </Fieldset>
        </Fieldset>
      ),
    ],
    ['the browser', (control) => <fieldset disabled>{control}</fieldset>],
  ])('does nothing and sends nothing when disabled by %s', async (by, wrap) => {
    // A group has its own `disabled`, and does not follow a `Field` around it.
    if (isGroup(name) && by === 'its Field') return;
    const onSubmit = vi.fn();
    render(<Form onSubmit={onSubmit}>{wrap(control(true))}</Form>);
    expect(main()).toBeDisabled();
    for (const element of form().querySelectorAll('fieldset *, .azio-field *'))
      if (element instanceof HTMLElement) act(() => element.click());
    expect(form().querySelector(':popover-open')).toBeNull();
    expect(form().querySelector('.azio-combobox__remove:enabled')).toBeNull();
    expect(sent()).toEqual([]);
    await send();
    expect(onSubmit).toHaveBeenCalledOnce();
  });
});

describe('what the browser checks', () => {
  const email = (
    <Field required>
      <Label>Email</Label>
      <Input type="email" name="email" />
      <FieldError when="missing">Enter your email.</FieldError>
      <FieldError when="invalid">Enter an email such as ana@example.com.</FieldError>
    </Field>
  );

  it('shows one message at a time, and a wrong value only on leaving the field', async () => {
    render(<Form>{email}</Form>);
    await userEvent.type(main(), 'ana');
    expect(main()).not.toHaveAttribute('aria-invalid', 'true');
    await userEvent.tab();
    expect(main()).toHaveAccessibleDescription('Enter an email such as ana@example.com.');
    // Still wrong: the message stays while it is corrected.
    await userEvent.type(main(), '@');
    expect(main()).toHaveAttribute('aria-invalid', 'true');
    await userEvent.type(main(), 'example.com');
    expect(main()).not.toHaveAttribute('aria-invalid', 'true');

    await userEvent.clear(main());
    await send();
    expect(main()).toHaveAccessibleDescription('Enter your email.');
    // The first letter is something, but not yet a wrong email.
    await userEvent.type(main(), 'a');
    expect(main()).not.toHaveAttribute('aria-invalid', 'true');
  });

  it.each([
    ['a number above the maximum', <Input key="" type="number" max={10} />, '11', '{Backspace}'],
    ['a number that is not whole', <Input key="" type="number" />, '1.5', '{Backspace}{Backspace}'],
    ['a short text', <Input key="" minLength={3} />, 'ab', 'c'],
    ['a short text in a Textarea', <Textarea key="" minLength={3} />, 'ab', 'c'],
    ['a format', <Input key="" pattern="[0-9]{5}" />, '1234', '5'],
    ['an amount', <NumberInput key="" locale="en-US" max={10} />, '11', '{Backspace}'],
    ['a color', <ColorPicker key="" {...colors} />, '#a651f', '0'],
  ])('refuses %s', async (_, control, wrong, correction) => {
    render(
      <Form>
        <Field>
          <Label>Name</Label>
          {control}
          <FieldError when="invalid">Not this.</FieldError>
        </Field>
      </Form>,
    );
    await userEvent.type(main(), wrong);
    await userEvent.tab();
    expect(main()).toHaveAccessibleDescription('Not this.');
    await userEvent.type(main(), correction);
    expect(main()).not.toHaveAccessibleDescription();
  });

  it('with several errors, all of them show, and the focus goes to the first', async () => {
    render(
      <Form>
        {email}
        {required('DatePicker', controls['DatePicker']!.control())}
        {controls['RadioGroup']!.control()}
      </Form>,
    );
    await userEvent.type(screen.getAllByRole('textbox')[1]!, '99');
    await send();
    expect(main()).toHaveFocus();
    await animationsSettled();
    for (const text of ['Enter your email.', 'Enter a valid date.', 'This is missing.'])
      expect(screen.getByText(text)).toBeVisible();
  });

  it('without a message for it, leaves it to the browser', async () => {
    const onInvalid = vi.fn((event: FormEvent) => event.isDefaultPrevented());
    render(
      <Form>
        <Field required>
          <Label>Name</Label>
          <Input onInvalid={onInvalid} />
          <FieldError when="invalid">Not this.</FieldError>
        </Field>
      </Form>,
    );
    await send();
    expect(onInvalid).toHaveReturnedWith(false);
    expect(main()).toHaveFocus();
    expect(main()).not.toHaveAttribute('aria-invalid', 'true');
    closeBalloon();
  });
});

describe('a message that shows on leaving the field', () => {
  it.each([
    [
      'Field',
      <Field key="">
        <Label>Name</Label>
        <Input type="email" />
        <FieldError when="invalid">Not this.</FieldError>
      </Field>,
      'ana',
    ],
    ['DatePicker', controls['DatePicker']!.control(), '99'],
  ])('in a %s, does not push away the button that is being pressed', async (_, control, wrong) => {
    const onClick = vi.fn();
    render(
      <>
        {control}
        <button onClick={onClick}>Back</button>
      </>,
    );
    const input = document.querySelector<HTMLInputElement>('input:not([type="hidden"])')!;
    await userEvent.type(input, wrong);
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(onClick).toHaveBeenCalledOnce();
    await expect.poll(() => input).toHaveAttribute('aria-invalid', 'true');
  });

  it('in a controlled field, nothing that is typed is lost', async () => {
    function Controlled() {
      const [value, setValue] = useState('');
      return (
        <Form>
          <Field required>
            <Label>Name</Label>
            <Input value={value} onChange={(event) => setValue(event.target.value)} />
            <FieldError when="missing">This is missing.</FieldError>
          </Field>
        </Form>
      );
    }
    render(<Controlled />);
    await send();
    expect(main()).toHaveAttribute('aria-invalid', 'true');
    await userEvent.type(main(), 'Ana');
    expect(main()).toHaveValue('Ana');
    expect(main()).not.toHaveAttribute('aria-invalid', 'true');
  });
});

describe('a field that is blocked with its panel open', () => {
  it.each(
    ['Combobox', 'DatePicker', 'ColorPicker'].flatMap((name) =>
      (['disabled', 'readOnly'] as const).map((prop) => [name, prop] as const),
    ),
  )('%s closes it when it becomes %s, and opens again after', async (name, prop) => {
    const field = (props: object) => {
      const { type: Control, props: own } = controls[name]!.control(true) as ReactElement<object>;
      return <Control aria-label="Field" {...own} {...props} />;
    };
    const panel = () => document.querySelector(':popover-open');
    const open = () =>
      userEvent.click(
        name === 'Combobox'
          ? screen.getByRole('combobox')
          : screen.getByRole('button', { name: /^Choose a/ }),
      );
    const { rerender } = render(field({}));
    await open();
    await expect.poll(panel).not.toBeNull();
    rerender(field({ [prop]: true }));
    await expect.poll(panel).toBeNull();

    rerender(field({}));
    await animationsSettled();
    expect(panel()).toBeNull();
    await open();
    await expect.poll(panel).not.toBeNull();
  });
});

describe('a field with an error that is not on screen', () => {
  const field = required('Input', controls['Input']!.control());

  it.each([
    ['with', field],
    [
      'without',
      <Field key="" required>
        <Label>Name</Label>
        <Input name="x" />
      </Field>,
    ],
  ])('in another tab, %s a message: the tab opens', async (_, field) => {
    render(
      <Form>
        <Tabs defaultValue="a">
          <TabList aria-label="Steps">
            <Tab value="a">A</Tab>
            <Tab value="b">B</Tab>
            <Tab value="c">C</Tab>
          </TabList>
          <TabPanel value="a">Text</TabPanel>
          <TabPanel value="b">{field}</TabPanel>
          <TabPanel value="c">
            <Input required aria-label="Later" />
          </TabPanel>
        </Tabs>
      </Form>,
    );
    await send();
    await expect
      .poll(() => screen.getByRole('tab', { name: 'B' }))
      .toHaveAttribute('aria-selected', 'true');
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1);
    expect(main()).toHaveFocus();
    closeBalloon();
  });

  it('in a closed section: it opens', async () => {
    render(
      <Form>
        <Accordion>
          <AccordionItem>
            <AccordionTitle>Address</AccordionTitle>
            <AccordionContent>{field}</AccordionContent>
          </AccordionItem>
        </Accordion>
      </Form>,
    );
    await send();
    await animationsSettled();
    expect(main()).toBeVisible();
    expect(main()).toHaveFocus();
  });

  describe('on a slow device, where the section takes longer to start opening', () => {
    /** The browser refuses the focus until this is called. */
    const delay = () => {
      const { style } = main();
      style.visibility = 'hidden';
      return async () => {
        for (let frame = 0; frame < 6; frame++) await new Promise(requestAnimationFrame);
        style.visibility = '';
      };
    };
    const section = (
      <AccordionItem>
        <AccordionTitle>Address</AccordionTitle>
        <AccordionContent>{field}</AccordionContent>
      </AccordionItem>
    );

    it('the focus waits for it', async () => {
      render(<Form>{section}</Form>);
      const show = delay();
      await send();
      await show();
      await expect.poll(main).toHaveFocus();
    });

    it('the focus waits for it, from the ErrorSummary', async () => {
      render(
        <Form>
          <ErrorSummary title="Fix" />
          {section}
        </Form>,
      );
      await send();
      const link = await screen.findByRole('link');
      await expect.poll(() => link.closest('.azio-error-summary')).toHaveFocus();
      // The submit does not open it: the link does.
      main().closest('details')!.open = false;
      const show = delay();
      await userEvent.click(link);
      await show();
      await expect.poll(main).toHaveFocus();
    });

    it('the focus stays with who moved it in the meantime', async () => {
      render(
        <>
          <Form>{section}</Form>
          <button>Other</button>
        </>,
      );
      const show = delay();
      await send();
      act(() => screen.getByRole('button', { name: 'Other' }).focus());
      await show();
      await animationsSettled();
      expect(screen.getByRole('button', { name: 'Other' })).toHaveFocus();
    });
  });
});

describe('a Fieldset that requires a choice', () => {
  const channels = (names = ['a', 'b'], checked: string[] = []) => (
    <Fieldset required data-testid="group">
      <Legend>Channels</Legend>
      {names.map((name) => (
        <Field key={name} orientation="horizontal">
          <Checkbox name="x" value={name} defaultChecked={checked.includes(name)} />
          <Label>{name}</Label>
        </Field>
      ))}
      <FieldError when="missing">Choose at least one.</FieldError>
    </Fieldset>
  );
  const box = (name: string) => screen.getByRole('checkbox', { name });

  it('refuses the form without any, shows the message in the group, and any of them is enough', async () => {
    const onSubmit = vi.fn();
    render(<Form onSubmit={onSubmit}>{channels()}</Form>);
    act(() => box('a').focus());
    act(() => box('a').blur());
    expect(screen.queryByText('Choose at least one.')).not.toBeInTheDocument();

    await send();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(box('a')).toHaveFocus();
    expect(screen.getByRole('group')).toHaveAccessibleDescription('Choose at least one.');
    await animationsSettled();
    expect(await axeViolations(form())).toEqual([]);

    await userEvent.click(box('b'));
    expect(screen.queryByText('Choose at least one.')).not.toBeInTheDocument();
    await send();
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(sent()).toEqual(['b']);

    // And again, after changing their mind.
    await userEvent.click(box('b'));
    await send();
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(screen.getByText('Choose at least one.')).toBeInTheDocument();
  });

  it('follows the reset of the form, in both directions', async () => {
    const onSubmit = vi.fn();
    const { rerender } = render(<Form onSubmit={onSubmit}>{channels()}</Form>);
    await userEvent.click(box('a'));
    act(() => form().reset());
    await expect.poll(() => form().matches(':valid')).toBe(false);

    rerender(<Form onSubmit={onSubmit}>{channels(['c', 'd'], ['d'])}</Form>);
    expect(form().matches(':valid')).toBe(true);
    await userEvent.click(box('d'));
    expect(form().matches(':valid')).toBe(false);
    act(() => form().reset());
    await expect.poll(() => form().matches(':valid')).toBe(true);
  });

  it('follows the options that come and go, and the application', async () => {
    function Controlled({ all }: { all: boolean }) {
      return (
        <Form>
          <Fieldset required>
            <Legend>Channels</Legend>
            <Checkbox aria-label="a" checked={all} onChange={() => {}} />
            <FieldError when="missing">Choose at least one.</FieldError>
          </Fieldset>
        </Form>
      );
    }
    const { rerender } = render(<Controlled all={false} />);
    await send();
    expect(screen.getByText('Choose at least one.')).toBeInTheDocument();
    rerender(<Controlled all />);
    expect(screen.queryByText('Choose at least one.')).not.toBeInTheDocument();
    expect(form().matches(':valid')).toBe(true);

    // The one that was holding the error is gone.
    rerender(<Form>{channels(['a', 'b'])}</Form>);
    rerender(<Form>{channels(['b'])}</Form>);
    expect(form().matches(':valid')).toBe(false);
    await userEvent.click(box('b'));
    expect(form().matches(':valid')).toBe(true);
  });

  it('with a disabled option, the error goes to the first that can be chosen', async () => {
    render(
      <Form>
        <Fieldset required>
          <Legend>Channels</Legend>
          <Checkbox aria-label="a" disabled />
          <Checkbox aria-label="b" />
          <FieldError when="missing">Choose at least one.</FieldError>
        </Fieldset>
        <Fieldset required disabled>
          <Legend>Others</Legend>
          <Checkbox aria-label="c" />
          <FieldError when="missing">Not this one.</FieldError>
        </Fieldset>
      </Form>,
    );
    await send();
    expect(box('b')).toHaveFocus();
    expect(screen.queryByText('Not this one.')).not.toBeInTheDocument();
  });

  it('without a message, does not hold the form: nobody would know why', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const onSubmit = vi.fn();
    render(
      <Form onSubmit={onSubmit}>
        <Fieldset required>
          <Legend>Channels</Legend>
          <Checkbox name="x" aria-label="a" />
        </Fieldset>
      </Form>,
    );
    await send();
    expect(onSubmit).toHaveBeenCalledOnce();
    vi.restoreAllMocks();
  });

  it('inside another group, each message stays in its own', async () => {
    render(
      <Form>
        <Fieldset data-testid="outer">
          <Legend>Outer</Legend>
          {channels()}
          <FieldError when="missing">Not this one.</FieldError>
        </Fieldset>
      </Form>,
    );
    await send();
    expect(screen.getByText('Choose at least one.')).toBeInTheDocument();
    expect(screen.queryByText('Not this one.')).not.toBeInTheDocument();
  });
});

describe('an ErrorSummary that finds the errors', () => {
  const title = (count: number) => `Fix ${count} fields`;
  const summary = () => screen.getByRole('group', { name: /^Fix/ });
  const links = () => screen.queryAllByRole('link').map((link) => link.textContent);
  const fields = (
    <>
      <Field required>
        <Label>Name</Label>
        <Input name="name" />
        <FieldError when="missing">Enter the name.</FieldError>
      </Field>
      {controls['RadioGroup']!.control()}
      {required('DatePicker', controls['DatePicker']!.control())}
      {/* Without a message of the application. */}
      <Field required>
        <Label>City</Label>
        <Input name="city" />
      </Field>
    </>
  );

  it('lists the messages in order, gets the focus, and each link goes to its field', async () => {
    const onSubmit = vi.fn();
    render(
      <Form onSubmit={onSubmit}>
        <ErrorSummary title={title} />
        {fields}
      </Form>,
    );
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    await userEvent.type(screen.getAllByRole('textbox')[1]!, '99');
    await send();
    await expect.poll(summary).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(summary()).toHaveAccessibleName('Fix 4 fields');
    expect(links().slice(0, 3)).toEqual([
      'Enter the name.',
      'This is missing.',
      'Enter a valid date.',
    ]);
    // The text is the one of the browser, and says nothing about which field it is.
    expect(links()[3]).toMatch(/^City: ./);
    await animationsSettled();
    expect(await axeViolations(form())).toEqual([]);

    await userEvent.click(screen.getByRole('link', { name: 'This is missing.' }));
    expect(screen.getAllByRole('radio')[0]).toHaveFocus();
    await userEvent.click(screen.getByRole('link', { name: /^City/ }));
    expect(screen.getByRole('textbox', { name: 'City' })).toHaveFocus();
    expect(location.hash).toBe('');
  });

  it('takes the place of the balloon of the browser', async () => {
    const refused = vi.fn((event: Event) => event.defaultPrevented);
    render(
      <Form onSubmit={() => {}}>
        <ErrorSummary title={title} />
        <Field required>
          <Label>City</Label>
          <Input name="city" />
        </Field>
      </Form>,
    );
    const input = screen.getByRole('textbox');
    input.addEventListener('invalid', refused);
    await send();
    expect(refused).toHaveReturnedWith(true);
    await expect.poll(summary).toHaveFocus();
  });

  it('stays the same while typing, and changes on the next submit', async () => {
    const onSubmit = vi.fn();
    render(
      <Form onSubmit={onSubmit}>
        <ErrorSummary title={title} />
        {required('Input', <Input name="a" />)}
        {required('Input', <Input name="b" />)}
      </Form>,
    );
    await send();
    await expect.poll(summary).toHaveFocus();
    const [first, second] = screen.getAllByRole('textbox') as [HTMLElement, HTMLElement];
    await userEvent.type(first, 'a');
    expect(links()).toHaveLength(2);
    expect(first).toHaveFocus();

    await send();
    await expect.poll(links).toHaveLength(1);
    await expect.poll(summary).toHaveFocus();
    await userEvent.type(second, 'b');
    await send();
    expect(onSubmit).toHaveBeenCalledOnce();
    await expect.poll(links).toHaveLength(0);
  });

  it('also reads the errors of the application, on submit or later', async () => {
    function Example() {
      const [taken, setTaken] = useState(0);
      return (
        <Form>
          <ErrorSummary title={title} submitCount={taken} />
          <Field invalid={taken > 0}>
            <Label>Name</Label>
            <Input />
            <FieldError>Already in use.</FieldError>
          </Field>
          <button type="button" onClick={() => setTaken(taken + 1)}>
            Answer
          </button>
        </Form>
      );
    }
    render(<Example />);
    await send();
    expect(links()).toEqual([]);
    await userEvent.click(screen.getByRole('button', { name: 'Answer' }));
    await expect.poll(links).toEqual(['Already in use.']);
    await expect.poll(summary).toHaveFocus();
  });

  it('goes away when the form is reset', async () => {
    render(
      <Form>
        <ErrorSummary title={title} />
        {fields}
      </Form>,
    );
    await send();
    await expect.poll(links).toHaveLength(4);
    act(() => form().reset());
    expect(links()).toEqual([]);
  });

  it('opens the tab and the section of the field', async () => {
    render(
      <Form>
        <ErrorSummary title={title} />
        <Tabs defaultValue="a">
          <TabList aria-label="Steps">
            <Tab value="a">A</Tab>
            <Tab value="b">B</Tab>
          </TabList>
          <TabPanel value="a">{required('Input', <Input name="first" />)}</TabPanel>
          <TabPanel value="b">
            <Accordion>
              <AccordionItem>
                <AccordionTitle>Address</AccordionTitle>
                <AccordionContent>
                  <Field required>
                    <Label>City</Label>
                    <Input />
                    <FieldError when="missing">Enter the city.</FieldError>
                  </Field>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </TabPanel>
        </Tabs>
      </Form>,
    );
    await send();
    await expect.poll(summary).toHaveFocus();
    await userEvent.click(screen.getByRole('link', { name: 'Enter the city.' }));
    await expect.poll(() => screen.getByRole('textbox', { name: 'City' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'B' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1);
  });
});

describe('a value that the application takes out later, such as after saving', () => {
  const dates = {
    locale: 'en-US',
    openLabel: 'Choose a date',
    previousLabel: 'Previous month',
    nextLabel: 'Next month',
    invalidMessage: 'Enter a valid date.',
  };
  const backAndForth = '{Tab}{Shift>}{Tab}{/Shift}'.repeat(3);

  // React applies again, later, the changes that changed nothing: there have to be a few of them.
  it.each<[string, string, string]>([
    ['DatePicker', '12292026', backAndForth],
    ['DatePicker', '12292026', '1111'],
    ['NumberInput', '12', backAndForth],
    ['NumberInput', '12', 'aaaa'],
    ['ColorPicker', '#a651f0', backAndForth],
    ['ColorPicker', '#a651f0', '    '],
  ])('does not come back to the %s, after %s and %s', async (name, text, keys) => {
    let clear = () => {};
    function Example() {
      const [day, setDay] = useState<string | null>('');
      const [number, setNumber] = useState<number | null>(null);
      const [color, setColor] = useState<string | null>('');
      useEffect(() => {
        clear = () => {
          setDay('');
          setNumber(null);
          setColor('');
        };
      }, []);
      if (name === 'ColorPicker')
        return <ColorPicker {...colors} aria-label="Name" value={color} onValueChange={setColor} />;
      return name === 'DatePicker' ? (
        <DatePicker {...dates} aria-label="Name" value={day} onValueChange={setDay} />
      ) : (
        <NumberInput locale="en-US" aria-label="Name" value={number} onValueChange={setNumber} />
      );
    }
    render(<Example />);
    const input = screen.getByRole('textbox');
    await userEvent.type(input, text);
    await userEvent.keyboard(keys);
    expect(input).not.toHaveValue('');
    const pause = () => new Promise((resolve) => setTimeout(resolve, 20));
    await act(async () => {
      await pause();
      clear();
    });
    await act(pause);
    expect(input).toHaveValue('');
  });
});
