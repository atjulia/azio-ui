# 0004 — Convenções de API dos componentes React

- Status: Aceita, revista em parte pela [ADR 0053](0053-exemplos-sem-storybook.md)
- Data: 2026-12-22

## Contexto

A consistência entre componentes depende de convenções fixadas cedo. O `Button` é o componente de
referência que materializa estas regras.

## Decisão

- **React 19 como mínimo.** `ref` é uma prop comum: sem `forwardRef`.
- **Props estendem o elemento nativo** (`ComponentPropsWithRef<'button'>`): tudo o que o HTML
  aceita funciona (`aria-*`, `onClick`, `disabled`...).
- **Props do Azio vêm depois do spread:** `data-variant` e `data-size` não são sobrescritos por
  acidente. `className` é **combinado**, nunca substituído.
- **Padrões seguros:** `Button` usa `type="button"` por padrão.
- **Sem polimorfismo (`as`/`asChild`) por enquanto.** Botão e link têm semânticas diferentes;
  quando for preciso um link com aparência de botão, ele será um componente próprio ou um padrão
  de composição decidido em outra ADR.
- **Nomes de variantes descrevem ênfase**, não cor: `primary | secondary | ghost`.
- **Estrutura por componente:**

  ```
  components/Button/
    Button.tsx          implementação
    Button.css          estilos (camada azio.components)
    Button.test.tsx     comportamento + axe
    Button.stories.tsx  documentação
    index.ts            API pública do componente
  ```

- **Imports relativos com extensão `.js`**, para que os tipos gerados resolvam também com
  `moduleResolution: nodenext`.

## Consequências

- Componentes futuros seguem esta estrutura e estas regras; desvios precisam de justificativa.
- Composição (Compound Components) e o padrão controlado/não controlado serão aplicados nos
  componentes que pedirem (Tabs, Select, Dialog), sempre com as duas formas suportadas.
