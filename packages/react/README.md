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

## Temas

Seguem a preferência do sistema. Para fixar um, use `data-theme="light"` ou `data-theme="dark"` em
`<html>`.

Para usar as cores da sua marca, instale também `@azio-ui/tokens`:

```tsx
import { createThemeCss } from '@azio-ui/tokens';

<style>{createThemeCss({ action: '#7c3aed', accent: '#7c3aed' })}</style>;
```

## Componentes

Accordion, Alert, AppShell, Avatar, Badge, Button, Card, Carousel, Checkbox, CheckCircle, CommandPalette,
ConfirmDialog, Dialog, EmptyState, ErrorState, ErrorSummary, Field, Fieldset, FilterChip, IconButton, IconTile,
Input, InputGroup, Kanban, Kbd, Label, Link, List, Menu, NavItem, Popover, ProgressBar, ProgressRing, RadioGroup,
Rollover, Select, Skeleton, Spinner, StatStrip, StepProgress, Switch, Tabs, Textarea, Toast e Tooltip.

O Kanban aceita qualquer conteúdo nos cartões. `KanbanCard`, `KanbanCardHeader`, `KanbanCardTitle` e
`KanbanCardRow` são peças opcionais para montar o seu.

O Azio não traz textos em nenhum idioma: os nomes lidos pelo leitor de tela são props.

## Navegadores

Testado em Chromium, Firefox e WebKit atuais.

## Licença

MIT
