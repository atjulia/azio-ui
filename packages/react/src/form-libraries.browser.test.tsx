import { zodResolver } from '@hookform/resolvers/zod';
import { act, render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import type { UseFormReturn } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { z } from 'zod';
import {
  Checkbox,
  ColorPicker,
  Combobox,
  DatePicker,
  ErrorSummary,
  Field,
  FieldCounter,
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
  Textarea,
} from './index.js';

/** The application checks, with react-hook-form and Zod: the browser does not, because of `noValidate`. */
type Library = UseFormReturn<{ x: unknown }>;

interface Control {
  control: (library: Library) => ReactElement;
  rule: z.ZodType;
  empty: unknown;
  filled: unknown;
  /** What the form sends with it, without the library. */
  sent: string[];
  fill: (element: HTMLElement) => Promise<void>;
  /** The control has a group in place of the `Field`. */
  isGroup?: boolean;
}

const message = 'Not without this.';
const text = z.string().min(1, message);
const type = (text: string) => (element: HTMLElement) => userEvent.type(element, text);
const click = (element: HTMLElement) => userEvent.click(element);

const dates = {
  locale: 'en-US',
  openLabel: 'Choose a date',
  previousLabel: 'Previous month',
  nextLabel: 'Next month',
  invalidMessage: 'Enter a valid date.',
};
const search = {
  options: [
    { value: 'a', label: 'Alpha' },
    { value: 'b', label: 'Beta' },
  ],
  emptyMessage: 'Nothing found.',
  resultsMessage: String,
  clearLabel: 'Clear',
};

const controls: Record<string, Control> = {
  Input: {
    control: ({ register }) => <Input {...register('x')} />,
    rule: text,
    empty: '',
    filled: 'a',
    sent: ['a'],
    fill: type('a'),
  },
  Textarea: {
    control: ({ register }) => <Textarea {...register('x')} />,
    rule: text,
    empty: '',
    filled: 'a',
    sent: ['a'],
    fill: type('a'),
  },
  Select: {
    control: ({ register }) => (
      <Select placeholder="Choose one" {...register('x')}>
        <option value="a">Alpha</option>
      </Select>
    ),
    rule: text,
    empty: '',
    filled: 'a',
    sent: ['a'],
    fill: (element) => userEvent.selectOptions(element, 'a'),
  },
  Checkbox: {
    control: ({ register }) => <Checkbox {...register('x')} />,
    rule: z.literal(true, message),
    empty: false,
    filled: true,
    sent: ['on'],
    fill: click,
  },
  Switch: {
    control: ({ register }) => <Switch {...register('x')} />,
    rule: z.literal(true, message),
    empty: false,
    filled: true,
    sent: ['on'],
    fill: click,
  },
  'Checkbox group': {
    control: ({ register, formState }) => (
      <Fieldset required invalid={Boolean(formState.errors.x)}>
        <Legend>Name</Legend>
        {['a', 'b'].map((value) => (
          <Field key={value} orientation="horizontal">
            <Checkbox value={value} {...register('x')} />
            <Label>{value}</Label>
          </Field>
        ))}
        <FieldError>{formState.errors.x?.message}</FieldError>
      </Fieldset>
    ),
    rule: z.array(z.string()).min(1, message),
    empty: [],
    filled: ['a'],
    sent: ['a'],
    fill: click,
    isGroup: true,
  },
  RadioGroup: {
    control: ({ register, formState }) => (
      <RadioGroup name="x" required invalid={Boolean(formState.errors.x)}>
        <Legend>Name</Legend>
        {['a', 'b'].map((value) => (
          <Field key={value} orientation="horizontal">
            <Radio value={value} {...register('x')} />
            <Label>{value}</Label>
          </Field>
        ))}
        <FieldError>{formState.errors.x?.message}</FieldError>
      </RadioGroup>
    ),
    rule: z.enum(['a', 'b'], message),
    empty: null,
    filled: 'a',
    sent: ['a'],
    fill: click,
    isGroup: true,
  },
  'RadioGroup, controlled': {
    control: ({ control, formState }) => (
      <Controller
        name="x"
        control={control}
        render={({ field }) => (
          <RadioGroup
            {...field}
            value={field.value as string | null}
            onValueChange={field.onChange}
            required
            invalid={Boolean(formState.errors.x)}
          >
            <Legend>Name</Legend>
            {['a', 'b'].map((value) => (
              <Field key={value} orientation="horizontal">
                <Radio value={value} />
                <Label>{value}</Label>
              </Field>
            ))}
            <FieldError>{formState.errors.x?.message}</FieldError>
          </RadioGroup>
        )}
      />
    ),
    rule: z.enum(['a', 'b'], message),
    empty: null,
    filled: 'a',
    sent: ['a'],
    fill: click,
    isGroup: true,
  },
  Combobox: {
    control: ({ control }) => (
      <Controller
        name="x"
        control={control}
        render={({ field }) => (
          <Combobox
            {...search}
            {...field}
            value={field.value as string}
            onValueChange={field.onChange}
          />
        )}
      />
    ),
    rule: text,
    empty: '',
    filled: 'a',
    sent: ['a'],
    fill: async (element) => {
      await userEvent.click(element);
      await userEvent.click(screen.getByRole('option', { name: 'Alpha' }));
    },
  },
  'Combobox multiple': {
    control: ({ control }) => (
      <Controller
        name="x"
        control={control}
        render={({ field }) => (
          <Combobox
            {...search}
            {...field}
            multiple
            removeLabel={(label) => `Remove ${label}`}
            chosenMessage={String}
            value={field.value as string[]}
            onValueChange={field.onChange}
          />
        )}
      />
    ),
    rule: z.array(z.string()).min(1, message),
    empty: [],
    filled: ['a'],
    sent: ['a'],
    fill: async (element) => {
      await userEvent.click(element);
      await userEvent.click(screen.getByRole('option', { name: 'Alpha' }));
      await userEvent.keyboard('{Escape}');
    },
  },
  DatePicker: {
    control: ({ control }) => (
      <Controller
        name="x"
        control={control}
        render={({ field }) => (
          <DatePicker
            {...dates}
            {...field}
            value={field.value as string}
            onValueChange={field.onChange}
          />
        )}
      />
    ),
    rule: text,
    empty: '',
    filled: '2026-12-29',
    sent: ['2026-12-29'],
    fill: type('12292026'),
  },
  ColorPicker: {
    control: ({ control }) => (
      <Controller
        name="x"
        control={control}
        render={({ field }) => (
          <ColorPicker
            {...field}
            openLabel="Choose a color"
            saturationLabel="Saturation"
            brightnessLabel="Brightness"
            hueLabel="Hue"
            value={field.value as string}
            onValueChange={field.onChange}
          />
        )}
      />
    ),
    rule: text,
    empty: '',
    filled: '#a651f0',
    sent: ['#a651f0'],
    fill: type('#A651F0'),
  },
  NumberInput: {
    control: ({ control }) => (
      <Controller
        name="x"
        control={control}
        render={({ field }) => (
          <NumberInput
            {...field}
            locale="pt-BR"
            decimals={2}
            value={field.value as number}
            onValueChange={field.onChange}
          />
        )}
      />
    ),
    rule: z.number(message),
    empty: null,
    filled: 1234.5,
    sent: ['1234.5'],
    fill: type('1234,5'),
  },
};

const form = () => screen.getByRole<HTMLFormElement>('form');
const sent = () => new FormData(form()).getAll('x');
const main = () =>
  form().querySelector<HTMLInputElement>('input:not([type="hidden"]), select, textarea')!;
/** Who has the state and the description: in a group, not each option. */
const owner = () => main().closest<HTMLElement>('fieldset') ?? main();
const send = () => userEvent.click(screen.getByRole('button', { name: 'Send' }));
const errors = () =>
  Array.from(form().querySelectorAll('.azio-field-error'), (error) => error.textContent);
const pause = (time = 50) => act(() => new Promise((resolve) => setTimeout(resolve, time)));

/** Everything that the summary says, even if only for a moment. */
function watchSummary() {
  const seen = new Set<string>();
  const observer = new MutationObserver(() => {
    for (const link of form().querySelectorAll('.azio-error-summary a')) seen.add(link.textContent);
  });
  observer.observe(form(), { childList: true, subtree: true });
  return () => {
    observer.disconnect();
    return [...seen];
  };
}

let library: Library;

function LibraryForm({
  of: { control, rule, empty, isGroup },
  onSubmit = () => {},
  hasSummary = false,
}: {
  of: Control;
  onSubmit?: (values: unknown) => void;
  hasSummary?: boolean;
}) {
  const form = useForm<{ x: unknown }>({
    defaultValues: { x: empty },
    resolver: zodResolver(z.object({ x: rule })),
    shouldFocusError: !hasSummary,
  });
  useEffect(() => {
    library = form;
  });
  const { errors, submitCount } = form.formState;
  return (
    <form
      noValidate
      aria-label="Form"
      onSubmit={(event) => void form.handleSubmit(({ x }) => onSubmit(x))(event)}
    >
      {hasSummary && (
        <ErrorSummary title={(count) => `${count} to fix`} submitCount={submitCount} />
      )}
      {isGroup ? (
        control(form)
      ) : (
        <Field required invalid={Boolean(errors.x)}>
          <Label>Name</Label>
          {control(form)}
          <FieldError>{errors.x?.message}</FieldError>
        </Field>
      )}
      <button>Send</button>
    </form>
  );
}

describe.each(Object.entries(controls))('%s with react-hook-form and Zod', (_, control) => {
  it('shows the message of the schema, with the focus on the field, until it is right', async () => {
    const onSubmit = vi.fn();
    render(<LibraryForm of={control} onSubmit={onSubmit} />);
    await send();
    await expect.poll(owner).toHaveAccessibleDescription(message);
    // Not valid in a common group.
    if (owner() === main() || owner().matches('[role="radiogroup"]'))
      expect(owner()).toHaveAttribute('aria-invalid', 'true');
    expect(main()).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();

    await control.fill(main());
    await expect.poll(() => screen.queryByText(message)).not.toBeInTheDocument();
    expect(owner()).not.toHaveAttribute('aria-invalid', 'true');
    await send();
    await expect.poll(() => onSubmit).toHaveBeenCalledExactlyOnceWith(control.filled);
  });

  it('follows what the library writes', async () => {
    render(<LibraryForm of={control} />);
    const start = sent();
    act(() => library.setValue('x', control.filled));
    await expect.poll(sent).toEqual(control.sent);
    act(() => library.reset());
    await expect.poll(sent).toEqual(start);
    act(() => library.reset({ x: control.filled }));
    await expect.poll(sent).toEqual(control.sent);
    // And stays there.
    await pause();
    expect(sent()).toEqual(control.sent);
    expect(library.getValues('x')).toEqual(control.filled);
    await control.fill(main());
    act(() => library.reset({ x: control.empty }));
    await expect.poll(sent).toEqual(start);
  });

  it('is in the ErrorSummary, only with the message of the schema', async () => {
    render(<LibraryForm of={control} hasSummary />);
    const stopWatching = watchSummary();
    await send();
    await expect.poll(() => screen.queryByRole('group', { name: '1 to fix' })).toHaveFocus();
    await pause();
    expect(stopWatching()).toEqual([message]);
    expect(screen.getByRole('group', { name: '1 to fix' })).toHaveFocus();
    await userEvent.click(screen.getByRole('link', { name: message }));
    expect(main()).toHaveFocus();
  });
});

describe('with react-hook-form and Zod', () => {
  it('a rule that takes time: the summary waits for it, without the text of the browser', async () => {
    const rule = z.string().refine(async (value) => {
      await new Promise((resolve) => setTimeout(resolve, 50));
      return value !== '';
    }, message);
    render(<LibraryForm of={{ ...controls['Input']!, rule }} hasSummary />);
    const stopWatching = watchSummary();
    await send();
    await expect.poll(() => screen.queryByRole('group', { name: '1 to fix' })).toHaveFocus();
    expect(stopWatching()).toEqual([message]);
  });

  it.each([
    ['leaving the field', '{Tab}'],
    ['sending with the keyboard', '{Enter}'],
  ])('what is not a date has a single message, on %s', async (_, key) => {
    const onSubmit = vi.fn();
    render(<LibraryForm of={controls['DatePicker']!} onSubmit={onSubmit} />);
    await userEvent.type(main(), '99');
    await userEvent.keyboard(key);
    await expect.poll(errors).toEqual(['Enter a valid date.']);
    await send();
    await pause();
    expect(errors()).toEqual(['Enter a valid date.']);
    expect(main()).toHaveAccessibleDescription('Enter a valid date.');
    expect(onSubmit).not.toHaveBeenCalled();

    await userEvent.clear(main());
    await send();
    await expect.poll(errors).toEqual([message]);
  });

  it('a rule between two fields shows in one of them', async () => {
    const schema = z
      .object({ start: z.iso.date(message), end: z.iso.date(message) })
      .refine(({ start, end }) => start <= end, { path: ['end'], error: 'Not before the start.' });
    function Dates() {
      const { control, handleSubmit } = useForm({
        resolver: zodResolver(schema),
        defaultValues: { start: '2026-12-29', end: '2026-12-01' },
      });
      return (
        <form noValidate aria-label="Form" onSubmit={(event) => void handleSubmit(() => {})(event)}>
          {(['start', 'end'] as const).map((name) => (
            <Controller
              key={name}
              name={name}
              control={control}
              render={({ field, fieldState }) => (
                <Field required invalid={fieldState.invalid}>
                  <Label>{name}</Label>
                  <DatePicker {...dates} {...field} onValueChange={field.onChange} />
                  <FieldError>{fieldState.error?.message}</FieldError>
                </Field>
              )}
            />
          ))}
          <button>Send</button>
        </form>
      );
    }
    render(<Dates />);
    await send();
    const end = screen.getByRole('textbox', { name: /end/ });
    await expect.poll(() => end).toHaveAccessibleDescription('Not before the start.');
    expect(errors()).toHaveLength(1);
    await expect.poll(() => end).toHaveFocus();
  });

  it('the FieldCounter follows a controlled field', async () => {
    const counted: Control = {
      ...controls['Textarea']!,
      control: ({ control }) => (
        <>
          <Controller
            name="x"
            control={control}
            render={({ field }) => <Textarea {...field} value={field.value as string} />}
          />
          <FieldCounter max={10} message={(left) => `${left} left`} />
        </>
      ),
    };
    render(<LibraryForm of={counted} />);
    act(() => library.setValue('x', 'abc'));
    await expect.poll(() => screen.queryByText('3/10')).toBeInTheDocument();
  });
});

describe('with Zod alone', () => {
  const schema = z.object({
    name: z.string().min(1, 'Enter the name.'),
    // `z.coerce.number()` turns an empty field into 0.
    price: z.string().min(1, 'Enter the price.').pipe(z.coerce.number('Enter a number.')),
    day: z.iso.date('Choose a date.'),
  });
  type Errors = z.core.$ZodFlattenedError<z.input<typeof schema>>['fieldErrors'];

  function ZodForm({ onSubmit }: { onSubmit: (values: unknown) => void }) {
    const [errors, setErrors] = useState<Errors>({});
    return (
      <form
        noValidate
        aria-label="Form"
        onSubmit={(event) => {
          event.preventDefault();
          const result = schema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
          setErrors(result.success ? {} : z.flattenError(result.error).fieldErrors);
          if (result.success) onSubmit(result.data);
        }}
      >
        <ErrorSummary title={(count) => `${count} to fix`} />
        <Field required invalid={Boolean(errors.name)}>
          <Label>Name</Label>
          <Input name="name" />
          <FieldError>{errors.name?.[0]}</FieldError>
        </Field>
        <Field required invalid={Boolean(errors.price)}>
          <Label>Price</Label>
          <NumberInput name="price" locale="pt-BR" currency="BRL" />
          <FieldError>{errors.price?.[0]}</FieldError>
        </Field>
        <Field required invalid={Boolean(errors.day)}>
          <Label>Day</Label>
          <DatePicker name="day" {...dates} />
          <FieldError>{errors.day?.[0]}</FieldError>
        </Field>
        <button>Send</button>
      </form>
    );
  }

  it('checks what the form sends, and the summary finds the messages on its own', async () => {
    const onSubmit = vi.fn();
    render(<ZodForm onSubmit={onSubmit} />);
    const stopWatching = watchSummary();
    await send();
    await expect.poll(() => screen.queryByRole('group', { name: '3 to fix' })).toHaveFocus();
    expect(stopWatching()).toEqual(['Enter the name.', 'Enter the price.', 'Choose a date.']);

    await userEvent.type(screen.getByRole('textbox', { name: /Name/ }), 'Ana');
    await userEvent.type(screen.getByRole('textbox', { name: /Price/ }), '1234,5');
    await userEvent.type(screen.getByRole('textbox', { name: /Day/ }), '12292026');
    await send();
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      name: 'Ana',
      price: 1234.5,
      day: '2026-12-29',
    });
    await expect.poll(errors).toEqual([]);
    await expect.poll(() => form().querySelector('.azio-error-summary')).toBeNull();
  });
});
