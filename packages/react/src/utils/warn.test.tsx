import { render } from '@testing-library/react';
import { StrictMode } from 'react';
import type { ReactElement } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { MockInstance } from 'vitest';
import {
  Calendar,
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
  Radio,
  RadioGroup,
  Select,
  Switch,
  Textarea,
} from '../index.js';

let warnings: MockInstance<typeof console.warn>;
beforeEach(() => {
  warnings = vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const messages = () => warnings.mock.calls.map(([message]) => message as string);
const wait = () => new Promise((resolve) => setTimeout(resolve, 5));

const search = {
  options: [],
  emptyMessage: 'None.',
  resultsMessage: String,
};
const date = {
  locale: 'en-US',
  openLabel: 'Choose a date',
  previousLabel: 'Previous month',
  nextLabel: 'Next month',
  invalidMessage: 'Enter a valid date.',
};

const color = {
  openLabel: 'Choose a color',
  saturationLabel: 'Saturation',
  brightnessLabel: 'Brightness',
  hueLabel: 'Hue',
};

const controls: [string, (props: { 'aria-label'?: string }) => ReactElement][] = [
  ['Input', (props) => <Input placeholder="Name" {...props} />],
  ['Textarea', (props) => <Textarea {...props} />],
  ['Select', (props) => <Select {...props} />],
  ['Checkbox', (props) => <Checkbox {...props} />],
  ['Switch', (props) => <Switch {...props} />],
  ['Combobox', (props) => <Combobox {...search} {...props} />],
  [
    'Combobox multiple',
    (props) => (
      <Combobox {...search} multiple removeLabel={String} chosenMessage={String} {...props} />
    ),
  ],
  ['DatePicker', (props) => <DatePicker {...date} {...props} />],
  ['ColorPicker', (props) => <ColorPicker {...color} {...props} />],
  [
    'Radio',
    (props) => (
      <RadioGroup>
        <Legend>Plan</Legend>
        <Radio value="a" {...props} />
      </RadioGroup>
    ),
  ],
];

it.each(controls)('%s without a name says so once, with the element', (_, control) => {
  const { container } = render(<StrictMode>{control({})}</StrictMode>);
  expect(messages()).toEqual([
    expect.stringContaining('Azio: this control has no accessible name'),
  ]);
  expect(warnings.mock.calls[0]![1]).toBe(container.querySelector('input, select, textarea'));
});

it.each(controls)('%s with a name says nothing', (_, control) => {
  render(
    <>
      {control({ 'aria-label': 'Name' })}
      <Field>
        <Label>Name</Label>
        <Input />
      </Field>
      {/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
      <label>
        Name <Input />
      </label>
    </>,
  );
  expect(messages()).toEqual([]);
});

it('an id on the control, and not on the Field, leaves it without the Label', () => {
  render(
    <Field>
      <Label>Name</Label>
      <Input id="mine" />
    </Field>,
  );
  expect(messages()).toHaveLength(1);
});

it('a day in another format says which prop it was', () => {
  render(<Calendar {...date} defaultValue="29/12/2026" min="" max={null} />);
  render(<DatePicker {...date} aria-label="Due" value="2026-12-29T00:00:00Z" max="2026-02-31" />);
  expect(messages()).toEqual([
    'Azio: Calendar takes a day as YYYY-MM-DD, and `defaultValue` got "29/12/2026".',
    'Azio: DatePicker takes a day as YYYY-MM-DD, and `value` got "2026-12-29T00:00:00Z".',
    'Azio: DatePicker takes a day as YYYY-MM-DD, and `max` got "2026-02-31".',
  ]);
});

it('a color in another format, or without a name for the group, says so', () => {
  render(<ColorPicker {...color} aria-label="Color" value="rebeccapurple" />);
  render(<ColorPicker {...color} aria-label="Color" value="#FA0" defaultValue="" />);
  render(
    <ColorPicker {...color} aria-label="Color" swatches={[{ value: '#ff', label: 'White' }]} />,
  );
  expect(messages()).toEqual([
    'Azio: ColorPicker takes a color as #rrggbb, and got "rebeccapurple".',
    'Azio: ColorPicker takes a color as #rrggbb, and got "#ff".',
    'Azio: ColorPicker with `swatches` needs `swatchesLabel`.',
  ]);
});

it('a required Fieldset needs its message', async () => {
  const { rerender } = render(
    <Fieldset required>
      <Legend>Channels</Legend>
      <FieldError when="missing">Choose at least one.</FieldError>
    </Fieldset>,
  );
  await wait();
  // The application checks it.
  render(
    <form noValidate>
      <Fieldset required>
        <Legend>Channels</Legend>
      </Fieldset>
    </form>,
  );
  await wait();
  expect(messages()).toEqual([]);
  rerender(
    <Fieldset required>
      <Legend>Channels</Legend>
    </Fieldset>,
  );
  await wait();
  expect(messages()).toEqual([expect.stringContaining('needs a FieldError when="missing"')]);
});

it('an ErrorSummary that finds the errors has to be in a form', () => {
  render(<ErrorSummary title="Fix" errors={[]} submitCount={0} />);
  render(
    <form>
      <ErrorSummary title="Fix" />
    </form>,
  );
  expect(messages()).toEqual([]);
  render(<ErrorSummary title="Fix" />);
  expect(messages()).toEqual([expect.stringContaining('inside the form')]);
});

it('a Combobox at its limit says why, and one that creates needs a value', () => {
  const props = { ...search, 'aria-label': 'City', createLabel: String, onCreate: () => {} };
  const several = { multiple: true as const, removeLabel: String, chosenMessage: String, max: 2 };
  render(<Combobox {...props} value="" />);
  render(<Combobox {...props} {...several} value={[]} maxMessage="Up to 2." />);
  expect(messages()).toEqual([]);
  render(<Combobox {...props} {...several} />);
  expect(messages()).toEqual([
    expect.stringContaining('`max` of Combobox needs `maxMessage`'),
    expect.stringContaining('`onCreate` of Combobox needs `value`'),
  ]);
});

it('says nothing in production', () => {
  vi.stubEnv('NODE_ENV', 'production');
  render(
    <>
      <Input />
      <DatePicker {...date} aria-label="Due" value="tomorrow" />
      <ErrorSummary title="Fix" />
    </>,
  );
  expect(messages()).toEqual([]);
});

it('the types refuse `readOnly` where the browser ignores it', () => {
  // @ts-expect-error -- it would do nothing.
  render(<Checkbox aria-label="Name" readOnly />);
  // @ts-expect-error -- it would do nothing.
  render(<Switch aria-label="Name" readOnly />);
  expect(messages()).toEqual([]);
});
