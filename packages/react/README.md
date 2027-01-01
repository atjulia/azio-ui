# @azio-ui/react

Mais de 50 componentes React para Web: acessíveis, com validação de formulários, temas claro e escuro e sem dependências
de terceiros.

[Documentação](https://atjulia.github.io/azio-ui/) ·
[Repositório](https://github.com/atjulia/azio-ui) ·
[Histórico](https://github.com/atjulia/azio-ui/blob/main/packages/react/CHANGELOG.md)

## Instalação

```sh
npm install @azio-ui/react
```

Requer React 19. Só ESM: use com Vite, Next.js ou outro bundler atual.

## Uso

Importe o CSS uma vez, na raiz da aplicação:

```tsx
import '@azio-ui/react/styles.css';
import { Button } from '@azio-ui/react';

<Button onClick={save}>Salvar</Button>;
```

No Next.js, o CSS vai no `layout.tsx`. Os componentes interativos já vêm com `'use client'`.

## Fundo e fonte da página

O Azio estiliza só os próprios componentes. O fundo, a cor do texto e a fonte da página ficam no CSS da sua
aplicação, com as variáveis do tema:

```css
body {
  margin: 0;
  background-color: var(--azio-color-bg-canvas);
  color: var(--azio-color-text);
  font-family: var(--azio-font-family-sans);
  line-height: var(--azio-font-line-height-normal);
}
```

Os valores mudam com o tema claro ou escuro e com um tema seu, se ele definir fundo, texto ou fonte.

## Formulários

O navegador verifica o campo, e a mensagem é sua:

```tsx
<Field required>
  <Label>E-mail</Label>
  <Input name="email" type="email" />
  <FieldError when="missing">Digite o seu e-mail.</FieldError>
  <FieldError when="invalid">Digite um e-mail completo, como nome@exemplo.com.</FieldError>
</Field>
```

O erro aparece ao enviar ou ao sair do campo e some quando é corrigido. Para o que só a sua aplicação sabe, use
`invalid` no `Field` e um `FieldError` sem `when`.

Em um formulário longo, comece com um `ErrorSummary`. Ele junta os erros do envio e leva a cada campo:

```tsx
<form>
  <ErrorSummary title={(count) => `Corrija ${count} campos para continuar`} />
  <Fieldset required>
    <Legend>Por onde avisar</Legend>
    {/* Um Field com Checkbox para cada canal */}
    <FieldError when="missing">Marque ao menos um canal.</FieldError>
  </Fieldset>
  <Field required>
    <Label>Preço</Label>
    <NumberInput name="preco" locale="pt-BR" currency="BRL" />
    <FieldError when="missing">Digite o preço.</FieldError>
  </Field>
</form>
```

### Com Zod e react-hook-form

O Azio não traz um validador e funciona com o que você já usa. Com `noValidate`, quem verifica é a sua aplicação, e o
`FieldError` fica sem `when`:

```tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

const schema = z.object({
  nome: z.string().min(1, 'Digite o nome.'),
  preco: z.number().nullable().pipe(z.number('Digite o preço.')),
});

function Produto() {
  const { register, control, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { nome: '', preco: null },
    shouldFocusError: false, // O foco vai para o ErrorSummary. Sem ele, tire esta linha.
  });
  const { errors, submitCount } = formState;

  return (
    <form noValidate onSubmit={handleSubmit(salvar)}>
      <ErrorSummary title={(count) => `Corrija ${count} campos`} submitCount={submitCount} />
      <Field required invalid={Boolean(errors.nome)}>
        <Label>Nome</Label>
        <Input {...register('nome')} />
        <FieldError>{errors.nome?.message}</FieldError>
      </Field>
      <Field required invalid={Boolean(errors.preco)}>
        <Label>Preço</Label>
        <Controller
          name="preco"
          control={control}
          render={({ field }) => (
            <NumberInput locale="pt-BR" currency="BRL" {...field} onValueChange={field.onChange} />
          )}
        />
        <FieldError>{errors.preco?.message}</FieldError>
      </Field>
    </form>
  );
}
```

| Campo                                                                | Como ligar                                         | Valor inicial                                                                   |
| -------------------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------- |
| `Input`, `Textarea`, `Select`                                        | `register`                                         | `''`                                                                            |
| `Checkbox`, `Switch`                                                 | `register`                                         | `false`, ou `[]` no grupo                                                       |
| `RadioGroup`, `DatePicker`, `NumberInput`, `ColorPicker`, `Combobox` | `Controller`, com `onValueChange={field.onChange}` | `null` no `RadioGroup` e no `NumberInput`; `''` nos outros; `[]` com `multiple` |

Só com o Zod, leia o formulário com `Object.fromEntries(new FormData(form))`. Nesse caso, um número chega como texto:
use `z.string().min(1, '…').pipe(z.coerce.number())`, porque `z.coerce.number()` sozinho transforma o campo vazio em `0`.
Onde há mais de uma escolha, use `getAll` do `FormData`.

### Avisos

Durante o desenvolvimento, o console avisa quando um campo está sem nome acessível, ou uma data ou cor está em outro formato.

## Temas

Seguem a preferência do sistema. Para fixar um, use `data-theme="light"` ou `data-theme="dark"` em
`<html>`, ou em qualquer elemento para mudar só aquela parte da página.

Para usar as cores da sua marca, instale também `@azio-ui/tokens`:

```tsx
import { createThemeCss } from '@azio-ui/tokens';

<style>{createThemeCss({ action: '#7c3aed', accent: '#7c3aed' })}</style>;
```

## Ajustar os estilos

Os estilos ficam nas camadas `azio.tokens` e `azio.components`. Seu CSS fora de camadas vence sem `!important`.
Prefira trocar as variáveis semânticas, como `--azio-color-bg-action`, às classes internas.

## Componentes

| Grupo            | Componentes                                                                                                                                                                                                                                    |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ações            | `Button`, `IconButton`, `Link`, `Menu`, `CommandPalette`, `Kbd`                                                                                                                                                                                |
| Formulários      | `Field`, `Label`, `Input`, `InputGroup`, `NumberInput`, `FieldCounter`, `DatePicker`, `Calendar`, `ColorPicker`, `Textarea`, `Select`, `Combobox`, `Checkbox`, `CheckCircle`, `RadioGroup`, `Switch`, `Fieldset`, `FilterChip`, `ErrorSummary` |
| Estrutura        | `AppShell`, `NavItem`, `Card`, `Tabs`, `Accordion`, `Breadcrumb`, `Carousel`, `Separator`                                                                                                                                                      |
| Camadas          | `Dialog`, `ConfirmDialog`, `Drawer`, `Popover`, `Tooltip`                                                                                                                                                                                      |
| Dados            | `Table`, `Pagination`, `List`, `SortableList`, `SortableListGroup`, `Kanban`, `StatStrip`, `ProgressBar`, `ProgressRing`, `StepProgress`, `BarChart`, `DonutChart`, `ProgressRings`, `Avatar`, `Badge`, `IconTile`                             |
| Avisos e estados | `Alert`, `Toast`, `Spinner`, `Skeleton`, `EmptyState`, `ErrorState`                                                                                                                                                                            |

- **Itens que mudam de lugar:** `Kanban`, `SortableList` e `SortableListGroup`, para listas que trocam itens, aceitam qualquer
  conteúdo. Quem não arrasta move pelo menu de cada item, e o leitor de tela anuncia a nova posição. `KanbanCard`,
  `KanbanCardHeader`, `KanbanCardTitle` e `KanbanCardRow` são peças opcionais para montar o cartão.
- **Toast:** o `Toaster` fica uma vez na raiz. Com um `Dialog` ou um `Drawer` aberto, os Toasts vão para dentro dele, e a ação
  continua funcionando.
- **Opções no `Menu`:** `MenuRadioGroup` e `MenuRadioItem` mostram a opção atual, como o tema ou a situação. Para formulários, use
  `Select` ou `RadioGroup`.
- **Gráficos:** `BarChart`, `DonutChart` e `ProgressRings` têm os nomes e os valores em texto, lidos pelo leitor de tela.
- **Textos:** o Azio não traz nenhum, em nenhum idioma. Os nomes lidos pelo leitor de tela são props.
- **Ícones:** os componentes aceitam qualquer `<svg>`. A sugestão é o [Lucide](https://lucide.dev).

## Navegadores

Testado nas versões atuais do Chromium, do Firefox e do WebKit, o motor do Safari.

## Licença

MIT
