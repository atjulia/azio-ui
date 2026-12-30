import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { installPopoverStub } from '../../../test/popover.js';
import { Field, FieldDescription } from '../Field/index.js';
import { Label } from '../Label/index.js';
import { Combobox } from './Combobox.js';
import type { ComboboxMultipleProps, ComboboxProps, ComboboxSingleProps } from './Combobox.js';

const cities: ComboboxProps['options'] = [
  { value: 'bel', label: 'Belém', description: 'Pará' },
  { value: 'fln', label: 'Florianópolis', keywords: ['Floripa'] },
  { value: 'rec', label: 'Recife', disabled: true },
  { value: 'sjc', label: 'São José dos Campos' },
  { value: 'sao', label: 'São Paulo' },
];

function Example(props: Partial<ComboboxSingleProps>) {
  return (
    <>
      <Combobox
        aria-label="City"
        options={cities}
        emptyMessage="No city found."
        resultsMessage={(count) => `${count} cities`}
        clearLabel="Clear"
        {...props}
      />
      <button>After</button>
    </>
  );
}

const field = () => screen.getByRole('combobox');
const options = () => screen.queryAllByRole('option').map((option) => option.textContent.trim());
const active = () => {
  const id = field().getAttribute('aria-activedescendant');
  return id && document.getElementById(id)!.textContent.trim();
};

beforeEach(() => {
  installPopoverStub();
});

describe('Combobox', () => {
  it('is a named field that opens a list with the same name', async () => {
    const { container } = render(
      <Field>
        <Label>City</Label>
        <Example aria-label={undefined} />
        <FieldDescription>Where it happens.</FieldDescription>
      </Field>,
    );
    const input = screen.getByRole('combobox', { name: 'City', description: 'Where it happens.' });
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(options()).toEqual([]);
    expect(await axeViolations(container)).toEqual([]);

    await userEvent.click(screen.getByText('City'));
    await userEvent.click(input);
    expect(input).toHaveAttribute('aria-expanded', 'true');
    const list = screen.getByRole('listbox', { name: 'City' });
    expect(input).toHaveAttribute('aria-controls', list.id);
    expect(options()).toHaveLength(5);
    expect(active()).toBeNull();
    expect(input).toHaveFocus();
    expect(await axeViolations(container)).toEqual([]);
  });

  it.each([
    ['without accents or capital letters', 'SAO', ['São José dos Campos', 'São Paulo']],
    ['by words in any order', 'campos sao', ['São José dos Campos']],
    ['by the description', 'para', ['Belém Pará']],
    ['by other words', 'floripa', ['Florianópolis']],
  ])('finds %s', async (_, query, expected) => {
    render(<Example />);
    await userEvent.type(field(), query);
    expect(options()).toEqual(expected);
    expect(active()).toBe(expected[0]);
    expect(screen.getByRole('status')).toHaveTextContent(`${expected.length} cities`);
  });

  it('Enter chooses the highlighted option, and only then sends the form', async () => {
    const onSubmit = vi.fn((data: FormData) => data.get('city'));
    const onValueChange = vi.fn();
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(new FormData(event.currentTarget));
        }}
      >
        <Example name="city" onValueChange={onValueChange} />
        <button type="submit">Send</button>
      </form>,
    );
    await userEvent.type(field(), 'sao{ArrowDown}{Enter}');
    expect(onValueChange.mock.calls).toEqual([['sao']]);
    expect(field()).toHaveValue('São Paulo');
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.keyboard('{Enter}');
    expect(onSubmit).toHaveReturnedWith('sao');
  });

  it('Enter without a result neither chooses nor sends the form', async () => {
    const onSubmit = vi.fn();
    render(
      <form onSubmit={onSubmit}>
        <Example />
        <button type="submit">Send</button>
      </form>,
    );
    await userEvent.type(field(), 'xyz{Enter}');
    expect(onSubmit).not.toHaveBeenCalled();
    expect(field()).toHaveValue('xyz');
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('status')).toHaveTextContent('No city found.');
  });

  it('the arrows open the list and go around it, and an unavailable option cannot be chosen', async () => {
    const onValueChange = vi.fn();
    render(<Example onValueChange={onValueChange} />);
    field().focus();
    await userEvent.keyboard('{ArrowUp}');
    expect(active()).toBe('São Paulo');
    await userEvent.keyboard('{ArrowDown}');
    expect(active()).toBe('Belém Pará');
    await userEvent.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}');
    expect(active()).toBe('Recife');
    expect(screen.getByRole('option', { name: 'Recife' })).toHaveAttribute('aria-disabled', 'true');
    await userEvent.keyboard('{Enter}');
    await userEvent.click(screen.getByRole('option', { name: 'Recife' }));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(field()).toHaveAttribute('aria-expanded', 'true');

    await userEvent.keyboard('{Alt>}{ArrowUp}{/Alt}');
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(field()).toHaveAttribute('aria-expanded', 'true');
    expect(active()).toBeNull();
  });

  it('opens on the chosen option, with everything in the list', async () => {
    render(<Example defaultValue="sjc" />);
    expect(field()).toHaveValue('São José dos Campos');
    field().focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(options()).toHaveLength(5);
    expect(active()).toBe('São José dos Campos');
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('São José dos Campos');
  });

  it('Tab confirms what was found, but not what the pointer was over', async () => {
    const onValueChange = vi.fn();
    render(<Example onValueChange={onValueChange} />);
    await userEvent.click(field());
    await userEvent.hover(screen.getByRole('option', { name: 'São Paulo' }));
    expect(active()).toBe('São Paulo');
    await userEvent.tab();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(field()).toHaveValue('');

    await userEvent.type(field(), 'flo');
    await userEvent.tab();
    expect(onValueChange.mock.calls).toEqual([['fln']]);
    expect(field()).toHaveValue('Florianópolis');
    expect(field()).not.toHaveFocus();
  });

  it('on leaving, the text goes back to the choice, unless it is the name of an option or empty', async () => {
    const onValueChange = vi.fn();
    render(<Example defaultValue="bel" onValueChange={onValueChange} />);
    const leave = () => userEvent.click(document.body);
    await userEvent.clear(field());
    await userEvent.type(field(), 'sao');
    await leave();
    expect(field()).toHaveValue('Belém');
    expect(onValueChange).not.toHaveBeenCalled();

    await userEvent.clear(field());
    await userEvent.type(field(), 'sao paulo');
    await leave();
    expect(field()).toHaveValue('São Paulo');
    await userEvent.clear(field());
    await leave();
    expect(field()).toHaveValue('');
    expect(onValueChange.mock.calls).toEqual([['sao'], ['']]);
  });

  it('Escape closes the list and gives the text back; closed, it is left to the page', async () => {
    render(<Example defaultValue="bel" />);
    await userEvent.type(field(), 'x');
    expect(fireEvent.keyDown(field(), { key: 'Escape' })).toBe(false);
    expect(field()).toHaveValue('Belém');
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    expect(fireEvent.keyDown(field(), { key: 'Escape' })).toBe(true);
  });

  it('the button undoes the choice and returns to the field', async () => {
    const onValueChange = vi.fn();
    render(<Example defaultValue="bel" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onValueChange.mock.calls).toEqual([['']]);
    expect(field()).toHaveValue('');
    expect(field()).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
  });

  it('follows the value of the application', async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<Example value="bel" onValueChange={onValueChange} />);
    await userEvent.click(field());
    await userEvent.click(screen.getByRole('option', { name: 'São Paulo' }));
    expect(onValueChange.mock.calls).toEqual([['sao']]);
    // The application did not accept it.
    expect(field()).toHaveValue('Belém');
    rerender(<Example value="fln" onValueChange={onValueChange} />);
    expect(field()).toHaveValue('Florianópolis');
    rerender(<Example value="" onValueChange={onValueChange} />);
    expect(field()).toHaveValue('');
  });

  it('shows the value itself when there is no option for it, since it is what the form sends', () => {
    const { container } = render(<Example name="city" defaultValue="zzz" />);
    expect(field()).toHaveValue('zzz');
    expect(container.querySelector<HTMLInputElement>('[name="city"]')!.value).toBe('zzz');
  });

  it('goes back to the initial option when the form is reset', async () => {
    render(
      <form data-testid="form">
        <Example name="city" defaultValue="bel" />
      </form>,
    );
    await userEvent.clear(field());
    await userEvent.type(field(), 'flo{Enter}');
    const form = screen.getByTestId<HTMLFormElement>('form');
    expect(new FormData(form).get('city')).toBe('fln');
    fireEvent.reset(form);
    expect(field()).toHaveValue('Belém');
    expect(new FormData(form).get('city')).toBe('bel');
  });

  it('has named groups, and hides the ones without a result', async () => {
    const { container } = render(
      <Example
        options={[
          { label: 'South', options: [{ value: 'fln', label: 'Florianópolis' }] },
          { label: 'North', options: [{ value: 'bel', label: 'Belém' }] },
          { value: 'other', label: 'Other city' },
        ]}
      />,
    );
    await userEvent.click(field());
    expect(screen.getByRole('group', { name: 'South' })).toHaveTextContent('Florianópolis');
    expect(options()).toEqual(['Florianópolis', 'Belém', 'Other city']);
    expect(await axeViolations(container)).toEqual([]);
    await userEvent.type(field(), 'bel');
    expect(screen.getAllByRole('group')).toHaveLength(1);
    expect(screen.getByRole('group', { name: 'North' })).toBeInTheDocument();
  });

  it('while the application searches, does not choose an old result', async () => {
    const onQueryChange = vi.fn();
    const onValueChange = vi.fn();
    function Server() {
      const [query, setQuery] = useState('');
      const [ready, setReady] = useState(true);
      return (
        <>
          <Example
            options={
              ready && query ? [{ value: query, label: `City ${query}` }] : cities.slice(0, 1)
            }
            loadingMessage={ready ? undefined : 'Searching'}
            onValueChange={onValueChange}
            onQueryChange={(next) => {
              onQueryChange(next);
              setQuery(next);
              setReady(next === '');
            }}
          />
          <button onMouseDown={(event) => event.preventDefault()} onClick={() => setReady(true)}>
            Answer
          </button>
        </>
      );
    }
    const { container } = render(<Server />);
    await userEvent.type(field(), 'z');
    // The options are taken as they come, without a filter.
    expect(options()).toEqual(['Belém Pará']);
    expect(active()).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('Searching');
    await userEvent.keyboard('{Enter}');
    expect(onValueChange).not.toHaveBeenCalled();
    expect(await axeViolations(container)).toEqual([]);

    await userEvent.click(screen.getByRole('button', { name: 'Answer' }));
    expect(active()).toBe('City z');
    await userEvent.keyboard('{Enter}');
    expect(onValueChange.mock.calls).toEqual([['z']]);
    expect(onQueryChange.mock.calls).toEqual([['z'], ['']]);
    // It is no longer in the list, but its name stays.
    expect(field()).toHaveValue('City z');
  });

  it('does not open when disabled or read-only', async () => {
    const { rerender } = render(<Example readOnly defaultValue="bel" name="city" />);
    await userEvent.click(field());
    await userEvent.keyboard('{ArrowDown}');
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
    rerender(
      <Field disabled>
        <Example defaultValue="bel" name="city" />
      </Field>,
    );
    expect(field()).toBeDisabled();
    expect(document.querySelector('[name="city"]')).toBeDisabled();
  });

  it('only renders the options that change', async () => {
    const onRender = vi.fn();
    // Only the option itself reads its icon.
    const list = ['A', 'B', 'C', 'D'].map((name) => ({
      value: name,
      label: name,
      get icon() {
        onRender(name);
        return null;
      },
    }));
    render(<Example options={list} />);
    field().focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(new Set(onRender.mock.calls.flat())).toEqual(new Set(['A', 'B', 'C', 'D']));
    onRender.mockClear();
    await userEvent.keyboard('{ArrowDown}');
    expect(active()).toBe('B');
    expect(new Set(onRender.mock.calls.flat())).toEqual(new Set(['A', 'B']));
  });

  it('sends className and style to the container, and the rest to the input', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Example ref={ref} className="mine" style={{ width: 200 }} id="city" size="sm" />);
    expect(ref.current).toBe(field());
    expect(field()).toHaveAttribute('id', 'city');
    expect(field()).toHaveAttribute('data-size', 'sm');
    expect(field().parentElement).toHaveClass('azio-combobox', 'mine');
    expect(field().parentElement).toHaveStyle({ width: '200px' });
  });
});

function Several(props: Partial<ComboboxMultipleProps>) {
  return (
    <>
      <Combobox
        aria-label="Cities"
        options={cities}
        emptyMessage="No city found."
        resultsMessage={(count) => `${count} cities`}
        clearLabel="Clear"
        removeLabel={(label) => `Remove ${label}`}
        chosenMessage={(count) => `${count} chosen`}
        {...props}
        multiple
      />
      <button>After</button>
    </>
  );
}

describe('Combobox with multiple', () => {
  const chips = () => screen.queryAllByRole('listitem').map((chip) => chip.textContent);
  const checked = () =>
    screen.queryAllByRole('option', { selected: true }).map((option) => option.textContent.trim());

  it('chooses one after the other, with the list open, and shows them in the field', async () => {
    const onValueChange = vi.fn();
    const { container } = render(<Several onValueChange={onValueChange} placeholder="Cities" />);
    expect(field()).toHaveAttribute('placeholder', 'Cities');
    expect(field()).not.toHaveAccessibleDescription();

    await userEvent.type(field(), 'paulo{Enter}');
    expect(field()).toHaveValue('');
    expect(field()).toHaveFocus();
    expect(field()).toHaveAttribute('aria-expanded', 'true');
    // Everything is back, and the arrows go on from the chosen one.
    expect(options()).toHaveLength(5);
    expect(active()).toBe('São Paulo');
    expect(screen.getByRole('status')).toHaveTextContent('1 chosen');

    await userEvent.click(screen.getByRole('option', { name: /Belém/ }));
    expect(onValueChange.mock.calls).toEqual([[['sao']], [['sao', 'bel']]]);
    expect(chips()).toEqual(['São Paulo', 'Belém']);
    expect(checked()).toEqual(['Belém Pará', 'São Paulo']);
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
    expect(field()).toHaveAccessibleDescription('São Paulo, Belém');
    // It would look like one more.
    expect(field()).not.toHaveAttribute('placeholder');
    expect(screen.getByRole('status')).toHaveTextContent('2 chosen');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('choosing again removes it, but not an unavailable one', async () => {
    const onValueChange = vi.fn();
    render(<Several defaultValue={['bel', 'rec']} onValueChange={onValueChange} />);
    await userEvent.click(field());
    await userEvent.click(screen.getByRole('option', { name: 'Recife' }));
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}{Enter}');
    expect(onValueChange.mock.calls).toEqual([[['rec']]]);
    expect(active()).toBe('Belém Pará');
  });

  it('the button of each one removes it, open or closed', async () => {
    const onValueChange = vi.fn();
    render(<Several defaultValue={['bel', 'rec', 'sao']} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Remove Recife' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['bel', 'sao']);
    expect(screen.getByRole('status')).toHaveTextContent('2 chosen');
    // With the pointer, neither the keyboard of the phone nor the list shows up.
    expect(field()).not.toHaveFocus();
    expect(field()).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(field());
    await userEvent.click(screen.getByRole('button', { name: 'Remove Belém' }));
    expect(chips()).toEqual(['São Paulo']);
    expect(field()).toHaveFocus();
    expect(field()).toHaveAttribute('aria-expanded', 'true');
  });

  it('a screen reader that focuses the button does not lose its place', async () => {
    render(<Several defaultValue={['bel']} />);
    const button = screen.getByRole('button', { name: 'Remove Belém' });
    // Only one stop for Tab: the field.
    await userEvent.tab();
    expect(field()).toHaveFocus();
    act(() => button.focus());
    fireEvent.click(button);
    expect(chips()).toEqual([]);
    expect(field()).toHaveFocus();
  });

  it('Backspace removes the last one, but only with nothing typed and pressed again', async () => {
    render(<Several defaultValue={['bel', 'sao']} />);
    await userEvent.type(field(), 'ab{Backspace}{Backspace}');
    expect(chips()).toHaveLength(2);
    // Held down since the text.
    fireEvent.keyDown(field(), { key: 'Backspace', repeat: true });
    expect(chips()).toHaveLength(2);
    await userEvent.keyboard('{Backspace}');
    expect(chips()).toEqual(['Belém']);
    await userEvent.keyboard('{Backspace}{Backspace}');
    expect(chips()).toEqual([]);
  });

  it('Tab adds what was found, and never removes', async () => {
    const onValueChange = vi.fn();
    render(<Several onValueChange={onValueChange} />);
    await userEvent.type(field(), 'flo');
    await userEvent.tab();
    expect(onValueChange.mock.calls).toEqual([[['fln']]]);
    expect(field()).toHaveValue('');
    expect(field()).toHaveAttribute('aria-expanded', 'false');

    // Already chosen.
    await userEvent.type(field(), 'flo');
    await userEvent.tab();
    // The one that was just removed.
    await userEvent.type(field(), 'flo{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith([]);
    await userEvent.tab();
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it('on leaving, a whole name is added, and anything else is only erased', async () => {
    const onQueryChange = vi.fn();
    render(<Several defaultValue={['sao']} onQueryChange={onQueryChange} />);
    const leave = () => userEvent.click(document.body);
    await userEvent.type(field(), 'belem');
    onQueryChange.mockClear();
    await leave();
    expect(chips()).toEqual(['São Paulo', 'Belém']);
    expect(onQueryChange.mock.calls).toEqual([['']]);
    for (const typed of ['belem', 'flo', 'x{Backspace}']) {
      await userEvent.type(field(), typed);
      await leave();
      expect(chips(), typed).toEqual(['São Paulo', 'Belém']);
      expect(field()).toHaveValue('');
    }
  });

  it('the button of the field removes all of them', async () => {
    const onValueChange = vi.fn();
    render(<Several defaultValue={['bel', 'sao']} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onValueChange.mock.calls).toEqual([[[]]]);
    expect(field()).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
  });

  it('beside the text is also the field', async () => {
    render(<Several defaultValue={['bel']} />);
    await userEvent.click(screen.getByRole('listitem'));
    expect(field()).toHaveFocus();
    expect(field()).toHaveAttribute('aria-expanded', 'true');
  });

  it('in a form, sends each one, is required without any, and goes back on reset', async () => {
    render(
      <form aria-label="Trip">
        <Several name="city" required defaultValue={['bel', 'sao']} />
      </form>,
    );
    const form = screen.getByRole<HTMLFormElement>('form');
    const sent = () => new FormData(form).getAll('city');
    expect(sent()).toEqual(['bel', 'sao']);
    // The input itself is empty, which must not hold the form.
    expect(form.checkValidity()).toBe(true);
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(sent()).toEqual([]);
    expect(form.checkValidity()).toBe(false);
    expect(field()).toBeRequired();
    act(() => form.reset());
    expect(sent()).toEqual(['bel', 'sao']);
    expect(field()).toHaveAttribute('aria-required', 'true');
  });

  it('follows the value of the application', () => {
    const { rerender } = render(<Several value={['sao', 'bel']} />);
    expect(chips()).toEqual(['São Paulo', 'Belém']);
    rerender(<Several value={['fln']} />);
    expect(chips()).toEqual(['Florianópolis']);
    rerender(<Several value={[]} />);
    expect(chips()).toEqual([]);
  });

  it('keeps the names of the chosen ones when they leave the list', async () => {
    const { rerender } = render(<Several defaultValue={['bel']} onQueryChange={() => {}} />);
    await userEvent.type(field(), 'flo');
    await userEvent.click(screen.getByRole('option', { name: 'Florianópolis' }));
    rerender(<Several options={[{ value: 'x', label: 'Xangri-lá' }]} onQueryChange={() => {}} />);
    expect(chips()).toEqual(['Belém', 'Florianópolis']);
    await userEvent.click(screen.getByRole('option', { name: 'Xangri-lá' }));
    expect(chips()).toEqual(['Belém', 'Florianópolis', 'Xangri-lá']);
  });

  it('an option without a known name can still be seen and removed', async () => {
    render(<Several defaultValue={['zzz']} />);
    await userEvent.click(screen.getByRole('button', { name: 'Remove zzz' }));
    expect(chips()).toEqual([]);
  });

  it('a repeated value counts once', async () => {
    const onValueChange = vi.fn();
    render(<Several defaultValue={['bel', 'sao', 'bel']} onValueChange={onValueChange} />);
    expect(chips()).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: 'Remove Belém' }));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(['sao']);
  });

  it('cannot be changed when disabled or read-only', async () => {
    const { rerender, container } = render(<Several readOnly defaultValue={['bel']} name="city" />);
    await userEvent.type(field(), '{Backspace}{ArrowDown}');
    await userEvent.click(screen.getByRole('listitem'));
    expect(chips()).toEqual(['Belém']);
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: /Remove|Clear/ })).not.toBeInTheDocument();
    rerender(
      <Field disabled>
        <Several defaultValue={['bel']} name="city" />
      </Field>,
    );
    expect(field()).toBeDisabled();
    expect(screen.queryByRole('button', { name: /Remove|Clear/ })).not.toBeInTheDocument();
    expect(document.querySelector('[name="city"]')).toBeDisabled();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('follows the Field, and sends ref and the rest to the input', () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <Field invalid>
        <Label>Where</Label>
        <Several
          ref={ref}
          aria-label={undefined}
          defaultValue={['bel']}
          className="mine"
          size="sm"
          data-test="x"
        />
        <FieldDescription>Up to three.</FieldDescription>
      </Field>,
    );
    expect(ref.current).toBe(screen.getByRole('combobox', { name: 'Where' }));
    expect(ref.current).toHaveAccessibleDescription('Belém Up to three.');
    expect(ref.current).toHaveAttribute('aria-invalid', 'true');
    expect(ref.current).toHaveAttribute('data-test', 'x');
    expect(ref.current).not.toHaveAttribute('size');
    expect(ref.current!.closest('.azio-combobox')).toHaveClass('mine');
  });
});

describe('Combobox with a limit', () => {
  const chips = () => screen.queryAllByRole('listitem').map((chip) => chip.textContent);
  const unavailable = () =>
    screen
      .getAllByRole('option')
      .filter((option) => option.ariaDisabled === 'true')
      .map((option) => option.textContent.trim());

  it('at the limit, says so and only takes one out', async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <Several
        max={2}
        maxMessage="Up to 2."
        defaultValue={['bel']}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(field());
    expect(unavailable()).toEqual(['Recife']);
    expect(screen.queryByText('Up to 2.')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('option', { name: 'São Paulo' }));
    expect(unavailable()).toEqual(['Florianópolis', 'Recife', 'São José dos Campos']);
    expect(screen.getByText('Up to 2.')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('2 chosen Up to 2.');
    expect(await axeViolations(container)).toEqual([]);

    await userEvent.click(screen.getByRole('option', { name: 'Florianópolis' }));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('option', { name: 'São Paulo' }));
    expect(chips()).toEqual(['Belém']);
    expect(unavailable()).toEqual(['Recife']);
    expect(screen.getByRole('status').textContent).toBe('1 chosen');
  });

  it('typing does not go over it either, by Enter, by Tab or by the whole name', async () => {
    const onValueChange = vi.fn();
    render(<Several max={1} maxMessage="Up to 1." value={['bel']} onValueChange={onValueChange} />);
    await userEvent.type(field(), 'flo');
    expect(active()).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('1 cities Up to 1.');
    await userEvent.keyboard('{Enter}');
    await userEvent.tab();
    await userEvent.type(field(), 'florianopolis');
    await userEvent.click(document.body);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(field()).toHaveValue('');
  });

  it('more than the limit, from the application, can only go down', async () => {
    const onValueChange = vi.fn();
    render(
      <Several
        max={1}
        maxMessage="Up to 1."
        defaultValue={['bel', 'sao']}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(field());
    await userEvent.click(screen.getByRole('option', { name: 'São Paulo' }));
    expect(onValueChange.mock.calls).toEqual([[['bel']]]);
    expect(unavailable()).toHaveLength(4);
  });
});

describe('Combobox with an item for all', () => {
  const all = (count: number) => `All ${count}`;
  const item = () => screen.queryByRole('option', { name: /^All/ });

  it('chooses the available ones, after the ones already chosen, and undoes it', async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <Several selectAllLabel={all} defaultValue={['sao', 'rec']} onValueChange={onValueChange} />,
    );
    field().focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(options()[0]).toBe('All 4');
    expect(active()).toBe('All 4');
    expect(item()).toHaveAttribute('aria-selected', 'false');
    await userEvent.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith(['sao', 'rec', 'bel', 'fln', 'sjc']);
    expect(item()).toHaveAttribute('aria-selected', 'true');
    expect(active()).toBe('All 4');
    expect(await axeViolations(container)).toEqual([]);
    // The unavailable one is not undone, as when choosing it again.
    await userEvent.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith(['rec']);
  });

  it('during a search, it is about the results, and never the first choice of Enter', async () => {
    const onValueChange = vi.fn();
    render(<Several selectAllLabel={all} onValueChange={onValueChange} />);
    await userEvent.type(field(), 'sao');
    expect(options()).toEqual(['All 2', 'São José dos Campos', 'São Paulo']);
    expect(active()).toBe('São José dos Campos');
    expect(screen.getByRole('status')).toHaveTextContent('2 cities');
    await userEvent.keyboard('{ArrowUp}');
    expect(active()).toBe('All 2');
    await userEvent.keyboard('{Enter}');
    expect(onValueChange.mock.calls).toEqual([[['sjc', 'sao']]]);
    // Everything is back: pressed again, it would be about all of them.
    expect(options()[0]).toBe('All 4');
    expect(active()).toBeNull();
    await userEvent.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it('Tab does not choose all of them', async () => {
    const onValueChange = vi.fn();
    render(<Several selectAllLabel={all} onValueChange={onValueChange} />);
    await userEvent.type(field(), 'sao{ArrowUp}');
    expect(active()).toBe('All 2');
    await userEvent.tab();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('only shows when it does something', async () => {
    const { rerender } = render(<Several selectAllLabel={all} />);
    await userEvent.type(field(), 'flo');
    expect(item()).not.toBeInTheDocument();
    rerender(<Several selectAllLabel={all} max={3} maxMessage="Up to 3." />);
    await userEvent.clear(field());
    expect(options()).toHaveLength(5);
    expect(item()).not.toBeInTheDocument();
    rerender(<Several selectAllLabel={all} loadingMessage="Searching" />);
    expect(item()).not.toBeInTheDocument();
    rerender(<Several selectAllLabel={all} />);
    expect(item()).toBeInTheDocument();
  });
});

describe('Combobox that creates options', () => {
  function Creates({
    multiple,
    onCreate,
    createLabel = (text) => `Create "${text}"`,
    ...props
  }: Partial<ComboboxProps>) {
    const [list, setList] = useState(cities);
    const [value, setValue] = useState<string[]>([]);
    const create = (text: string) => {
      onCreate?.(text);
      setList([...list, { value: `new-${text}`, label: text }]);
      setValue([...(multiple ? value : []), `new-${text}`]);
    };
    const common = {
      options: list,
      createLabel,
      onCreate: create,
    };
    return multiple ? (
      <Several
        {...(props as Partial<ComboboxMultipleProps>)}
        {...common}
        value={value}
        onValueChange={setValue}
      />
    ) : (
      <Example
        {...(props as Partial<ComboboxSingleProps>)}
        {...common}
        value={value[0] ?? ''}
        onValueChange={(next) => setValue(next ? [next] : [])}
      />
    );
  }
  const item = () => screen.queryByRole('option', { name: /^Create/ });

  it('without a result, Enter creates what was typed, without the spaces around it', async () => {
    const onCreate = vi.fn();
    const onSubmit = vi.fn();
    const { container } = render(
      <form onSubmit={onSubmit}>
        <Creates onCreate={onCreate} name="city" />
      </form>,
    );
    await userEvent.type(field(), ' Natal ');
    expect(options()).toEqual(['Create "Natal"']);
    expect(active()).toBe('Create "Natal"');
    expect(field()).toHaveAttribute('aria-expanded', 'true');
    // The highlighted item says the rest.
    expect(screen.getByRole('status')).toHaveTextContent('No city found.');
    expect(await axeViolations(container)).toEqual([]);
    await userEvent.keyboard('{Enter}');
    expect(onCreate.mock.calls).toEqual([['Natal']]);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(field()).toHaveValue('Natal');
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    expect(new FormData(container.querySelector('form')!).get('city')).toBe('new-Natal');
  });

  it('with results, it comes last, and the first result is still the choice of Enter', async () => {
    const onCreate = vi.fn();
    render(<Creates onCreate={onCreate} />);
    await userEvent.type(field(), 'sao');
    expect(options()).toEqual(['São José dos Campos', 'São Paulo', 'Create "sao"']);
    expect(active()).toBe('São José dos Campos');
    expect(screen.getByRole('status')).toHaveTextContent('2 cities');
    await userEvent.keyboard('{ArrowUp}{Enter}');
    expect(onCreate.mock.calls).toEqual([['sao']]);
  });

  it('does not offer what already exists, but an accent makes another name', async () => {
    render(<Creates />);
    await userEvent.type(field(), 'são paulo');
    expect(item()).not.toBeInTheDocument();
    await userEvent.clear(field());
    // Unavailable, but it exists.
    await userEvent.type(field(), 'RECIFE ');
    expect(item()).not.toBeInTheDocument();
    await userEvent.clear(field());
    await userEvent.type(field(), 'Belem');
    expect(item()).toBeInTheDocument();
    await userEvent.clear(field());
    await userEvent.type(field(), '   ');
    expect(item()).not.toBeInTheDocument();
  });

  it('neither Tab nor leaving creates', async () => {
    const onCreate = vi.fn();
    render(<Creates onCreate={onCreate} createLabel={(text) => text} />);
    await userEvent.type(field(), 'Natal');
    await userEvent.tab();
    expect(field()).toHaveValue('');
    await userEvent.type(field(), 'Natal');
    await userEvent.click(document.body);
    expect(field()).toHaveValue('');
    expect(onCreate).not.toHaveBeenCalled();
  });

  it('with multiple, the list stays open for the next one', async () => {
    render(<Creates multiple selectAllLabel={(count) => `All ${count}`} />);
    await userEvent.type(field(), 'Natal{Enter}');
    await userEvent.type(field(), 'Olinda');
    await userEvent.click(item()!);
    expect(field()).toHaveValue('');
    expect(field()).toHaveAttribute('aria-expanded', 'true');
    expect(field()).toHaveAccessibleDescription('Natal, Olinda');
    expect(screen.getByRole('status')).toHaveTextContent('2 chosen');
    expect(options()).toHaveLength(8);
  });

  it('neither at the limit nor while the application searches', async () => {
    const props = { onCreate: vi.fn(), createLabel: (text: string) => `Create "${text}"` };
    const limit = { max: 1, maxMessage: 'Up to 1.' };
    const { rerender } = render(<Several {...props} {...limit} value={['bel']} />);
    await userEvent.type(field(), 'Natal');
    expect(item()).not.toBeInTheDocument();
    rerender(<Several {...props} value={['bel']} loadingMessage="Searching" />);
    expect(item()).not.toBeInTheDocument();
    await userEvent.keyboard('{Enter}');
    expect(props.onCreate).not.toHaveBeenCalled();
    rerender(<Several {...props} value={['bel']} />);
    expect(item()).toBeInTheDocument();
  });
});
