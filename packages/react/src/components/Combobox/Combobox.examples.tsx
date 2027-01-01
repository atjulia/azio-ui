import { useEffect, useState } from 'react';
import { Folder } from 'lucide-react';
import { Avatar } from '../Avatar/index.js';
import { Button } from '../Button/index.js';
import { Dialog, DialogActions, DialogClose, DialogHeader, DialogTitle } from '../Dialog/index.js';
import { Field, FieldDescription, FieldError } from '../Field/index.js';
import { Label } from '../Label/index.js';
import { Radio, RadioGroup } from '../RadioGroup/index.js';
import { Legend } from '../Fieldset/index.js';
import { Combobox } from './Combobox.js';

const cities = [
  'Belém',
  'Belo Horizonte',
  'Brasília',
  'Curitiba',
  'Florianópolis',
  'Fortaleza',
  'Goiânia',
  'Joinville',
  'Manaus',
  'Porto Alegre',
  'Recife',
  'Rio de Janeiro',
  'Salvador',
  'São José dos Campos',
  'São Paulo',
  'Vitória',
].map((label) => ({ value: label.toLowerCase().replaceAll(' ', '-'), label }));

/** Digite parte do nome, com ou sem acento. Enter e Tab escolhem a opção destacada. */
export function Default() {
  return (
    <Field>
      <Label>Cidade</Label>
      <Combobox
        options={cities}
        emptyMessage="Nenhuma cidade encontrada."
        resultsMessage={(count) => (count === 1 ? '1 cidade' : `${count} cidades`)}
        placeholder="Escolha uma cidade"
        clearLabel="Limpar a cidade"
        name="city"
      />
    </Field>
  );
}

/**
 * Com `multiple`, a lista fica aberta para escolher a próxima, e as escolhidas aparecem no campo. Escolher de
 * novo remove. Com o campo vazio, Backspace remove a última.
 */
export function Multiple() {
  return (
    <Field>
      <Label>Cidades</Label>
      <Combobox
        options={cities}
        emptyMessage="Nenhuma cidade encontrada."
        resultsMessage={(count) => (count === 1 ? '1 cidade' : `${count} cidades`)}
        placeholder="Escolha as cidades"
        multiple
        removeLabel={(label) => `Remover ${label}`}
        chosenMessage={(count) =>
          count === 1 ? '1 cidade escolhida' : `${count} cidades escolhidas`
        }
        clearLabel="Limpar as cidades"
        defaultValue={['florianópolis', 'recife']}
        name="cities"
      />
    </Field>
  );
}

/**
 * `max` limita quantas podem ser escolhidas. No limite, as outras ficam indisponíveis, e a lista diz por quê. Diga o
 * limite antes também, em uma `FieldDescription`.
 */
export function Limit() {
  return (
    <Field>
      <Label>Cidades favoritas</Label>
      <Combobox
        options={cities}
        emptyMessage="Nenhuma cidade encontrada."
        resultsMessage={(count) => (count === 1 ? '1 cidade' : `${count} cidades`)}
        placeholder="Escolha as cidades"
        multiple
        removeLabel={(label) => `Remover ${label}`}
        chosenMessage={(count) =>
          count === 1 ? '1 cidade escolhida' : `${count} cidades escolhidas`
        }
        clearLabel="Limpar as cidades"
        max={3}
        maxMessage="Você pode escolher até 3 cidades."
        defaultValue={['florianópolis', 'recife']}
      />
      <FieldDescription>Até 3 cidades.</FieldDescription>
    </Field>
  );
}

/**
 * O primeiro item escolhe todas, ou desfaz. Durante a busca, ele vale só para o que foi encontrado: digite "sao" e
 * veja a quantidade mudar.
 */
export function SelectAll() {
  return (
    <Field>
      <Label>Cidades atendidas</Label>
      <Combobox
        options={cities}
        emptyMessage="Nenhuma cidade encontrada."
        resultsMessage={(count) => (count === 1 ? '1 cidade' : `${count} cidades`)}
        placeholder="Escolha as cidades"
        multiple
        removeLabel={(label) => `Remover ${label}`}
        chosenMessage={(count) =>
          count === 1 ? '1 cidade escolhida' : `${count} cidades escolhidas`
        }
        clearLabel="Limpar as cidades"
        selectAllLabel={(count) => `Selecionar todas (${count})`}
      />
    </Field>
  );
}

/**
 * O que não está na lista pode ser criado: digite "Natal" e aperte Enter. A aplicação acrescenta a opção em `options` e
 * em `value`, na hora ou depois de um diálogo que peça o resto. Sair do campo não cria nada.
 */
export function Create() {
  const [labels, setLabels] = useState(['Urgente', 'Cliente novo', 'Aguardando resposta']);
  const [value, setValue] = useState<string[]>(['Urgente']);
  return (
    <Field>
      <Label>Etiquetas</Label>
      <Combobox
        emptyMessage="Nenhuma etiqueta encontrada."
        resultsMessage={(count) => (count === 1 ? '1 etiqueta' : `${count} etiquetas`)}
        placeholder="Escolha ou crie etiquetas"
        multiple
        removeLabel={(label) => `Remover ${label}`}
        chosenMessage={(count) =>
          count === 1 ? '1 etiqueta escolhida' : `${count} etiquetas escolhidas`
        }
        clearLabel="Limpar as etiquetas"
        options={labels.map((label) => ({ value: label, label }))}
        value={value}
        onValueChange={setValue}
        createLabel={(text) => `Criar "${text}"`}
        onCreate={(text) => {
          setLabels([...labels, text]);
          setValue([...value, text]);
        }}
      />
    </Field>
  );
}

/** Opções em grupos. Um grupo sem resultado some durante a busca. */
export function Groups() {
  return (
    <Field>
      <Label>Cidade</Label>
      <Combobox
        options={[
          {
            label: 'Sul',
            options: cities.filter(({ label }) => /Curi|Flori|Join|Alegre/.test(label)),
          },
          {
            label: 'Sudeste',
            options: cities.filter(({ label }) => /Rio|Paulo|Vit|Belo/.test(label)),
          },
          { label: 'Nordeste', options: cities.filter(({ label }) => /Fort|Rec|Salv/.test(label)) },
        ]}
        emptyMessage="Nenhuma cidade encontrada."
        resultsMessage={(count) => (count === 1 ? '1 cidade' : `${count} cidades`)}
        placeholder="Escolha uma cidade"
        defaultValue="curitiba"
        clearLabel="Limpar a cidade"
      />
    </Field>
  );
}

const people = [
  { value: 'ana', label: 'Ana Souza', description: 'Design' },
  { value: 'bruno', label: 'Bruno Lima', description: 'Engenharia' },
  { value: 'carla', label: 'Carla Dias', description: 'Produto' },
  { value: 'diego', label: 'Diego Alves', description: 'De férias', disabled: true },
  { value: 'elisa', label: 'Elisa Prado', description: 'Engenharia' },
].map((person) => ({ ...person, icon: <Avatar size="sm" name={person.label} /> }));

/** Com uma segunda linha e um ícone. A busca também olha a segunda linha: tente "engenharia". */
export function DescriptionAndIcon() {
  return (
    <Field>
      <Label>Responsável</Label>
      <Combobox
        options={people}
        emptyMessage="Ninguém encontrado."
        resultsMessage={(count) => `${count} pessoas`}
        placeholder="Busque por nome ou área"
        clearLabel="Remover a pessoa"
      />
    </Field>
  );
}

/**
 * Com `onQueryChange`, quem busca é a aplicação. Passe `loadingMessage` desde a primeira letra até a
 * resposta chegar.
 */
export function ServerSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ for: '', options: cities.slice(0, 0) });
  useEffect(() => {
    // No lugar de uma chamada ao servidor.
    const timer = setTimeout(
      () =>
        setResults({
          for: query,
          options: cities.filter(({ label }) =>
            query ? label.toLowerCase().startsWith(query.toLowerCase()) : false,
          ),
        }),
      700,
    );
    return () => clearTimeout(timer);
  }, [query]);
  return (
    <Field>
      <Label>Cidade</Label>
      <Combobox
        resultsMessage={(count) => (count === 1 ? '1 cidade' : `${count} cidades`)}
        placeholder="Escolha uma cidade"
        clearLabel="Limpar a cidade"
        options={results.options}
        onQueryChange={setQuery}
        loadingMessage={query !== results.for ? 'Buscando…' : undefined}
        emptyMessage={query ? 'Nenhuma cidade encontrada.' : 'Digite o começo do nome.'}
      />
    </Field>
  );
}

/** Obrigatório: enviar sem escolher mostra o erro. Sem `clearLabel`, não há botão para desfazer a escolha. */
export function Required() {
  return (
    <form
      onSubmit={(event) => event.preventDefault()}
      style={{ display: 'grid', gap: 'var(--azio-space-4)', justifyItems: 'start' }}
    >
      <Field required style={{ inlineSize: '100%' }}>
        <Label>Cidade</Label>
        <Combobox
          options={cities}
          emptyMessage="Nenhuma cidade encontrada."
          resultsMessage={(count) => (count === 1 ? '1 cidade' : `${count} cidades`)}
          placeholder="Escolha uma cidade"
          name="cidade"
        />
        <FieldDescription>Onde o evento acontece.</FieldDescription>
        <FieldError when="missing">Escolha uma cidade.</FieldError>
      </Field>
      <Button type="submit">Criar evento</Button>
    </form>
  );
}

/** Os mesmos tamanhos do `Input`. */
export function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--azio-space-3)' }}>
      <Combobox
        options={cities}
        emptyMessage="Nenhuma cidade encontrada."
        resultsMessage={(count) => (count === 1 ? '1 cidade' : `${count} cidades`)}
        placeholder="Escolha uma cidade"
        clearLabel="Limpar a cidade"
        size="sm"
        aria-label="Cidade, pequeno"
        defaultValue="recife"
      />
      <Combobox
        options={cities}
        emptyMessage="Nenhuma cidade encontrada."
        resultsMessage={(count) => (count === 1 ? '1 cidade' : `${count} cidades`)}
        placeholder="Escolha uma cidade"
        clearLabel="Limpar a cidade"
        size="md"
        aria-label="Cidade, médio"
        defaultValue="recife"
      />
      <Combobox
        options={cities}
        emptyMessage="Nenhuma cidade encontrada."
        resultsMessage={(count) => (count === 1 ? '1 cidade' : `${count} cidades`)}
        placeholder="Escolha uma cidade"
        clearLabel="Limpar a cidade"
        size="lg"
        aria-label="Cidade, grande"
      />
      <Combobox
        options={cities}
        emptyMessage="Nenhuma cidade encontrada."
        resultsMessage={(count) => (count === 1 ? '1 cidade' : `${count} cidades`)}
        placeholder="Escolha uma cidade"
        clearLabel="Limpar a cidade"
        disabled
        aria-label="Cidade, desabilitado"
        defaultValue="recife"
      />
    </div>
  );
}

/** Dentro de um diálogo, Esc fecha primeiro a lista. */
export function InsideDialog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Mover projeto</Button>
      <Dialog open={open} onClose={() => setOpen(false)} size="sm">
        <DialogHeader>
          <DialogTitle>Mover projeto</DialogTitle>
        </DialogHeader>
        <Field>
          <Label>Pasta</Label>
          <Combobox
            options={['Clientes', 'Interno', 'Modelos', 'Arquivo'].map((label) => ({
              value: label,
              label,
              icon: <Folder size={16} />,
            }))}
            emptyMessage="Nenhuma pasta encontrada."
            resultsMessage={(count) => `${count} pastas`}
            clearLabel="Limpar a pasta"
            placeholder="Escolha uma pasta"
          />
        </Field>
        <DialogActions>
          <DialogClose>Cancelar</DialogClose>
          <Button onClick={() => setOpen(false)}>Mover</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

/** Quando não usar: com poucas opções, `RadioGroup` mostra todas; com uma lista curta, `Select`. */
export function WhenNotToUse() {
  return (
    <RadioGroup variant="segmented" defaultValue="mes">
      <Legend>Período</Legend>
      {[
        ['semana', 'Semana'],
        ['mes', 'Mês'],
        ['ano', 'Ano'],
      ].map(([value, label]) => (
        <Field key={value}>
          <Radio value={value!} />
          <Label>{label}</Label>
        </Field>
      ))}
    </RadioGroup>
  );
}
