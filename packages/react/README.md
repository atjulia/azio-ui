# @azio-ui/react

Componentes React do Azio para Web: acessíveis, sem dependências externas e com tema claro e escuro.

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

Durante o desenvolvimento, o console avisa quando um campo está sem nome acessível ou uma data está em outro formato.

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

| Grupo            | Componentes                                                                                                                                                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ações            | `Button`, `IconButton`, `Link`, `Menu`, `CommandPalette`, `Kbd`                                                                                                                                                                 |
| Formulários      | `Field`, `Label`, `Input`, `InputGroup`, `NumberInput`, `FieldCounter`, `DatePicker`, `Calendar`, `Textarea`, `Select`, `Combobox`, `Checkbox`, `CheckCircle`, `RadioGroup`, `Switch`, `Fieldset`, `FilterChip`, `ErrorSummary` |
| Estrutura        | `AppShell`, `NavItem`, `Card`, `Tabs`, `Accordion`, `Breadcrumb`, `Carousel`, `Separator`                                                                                                                                       |
| Camadas          | `Dialog`, `ConfirmDialog`, `Drawer`, `Popover`, `Tooltip`                                                                                                                                                                       |
| Dados            | `Table`, `Pagination`, `List`, `Kanban`, `StatStrip`, `ProgressBar`, `ProgressRing`, `StepProgress`, `Avatar`, `Badge`, `IconTile`                                                                                              |
| Avisos e estados | `Alert`, `Toast`, `Spinner`, `Skeleton`, `EmptyState`, `ErrorState`                                                                                                                                                             |

O Kanban aceita qualquer conteúdo nos cartões. `KanbanCard`, `KanbanCardHeader`, `KanbanCardTitle` e
`KanbanCardRow` são peças opcionais para montar o seu.

O Azio não traz textos em nenhum idioma: os nomes lidos pelo leitor de tela são props.

## Navegadores

Testado em Chromium, Firefox e WebKit atuais.

## Licença

MIT
