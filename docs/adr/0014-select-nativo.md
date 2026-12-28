# 0014 — Select sobre o `<select>` nativo

- Status: Aceita, revista em parte pela [ADR 0022](0022-superficie-flutuante.md)
- Data: 2026-12-22

## Contexto

O Select fecha o conjunto básico de formulários. Listas feitas à mão são uma das maiores fontes de
defeitos de acessibilidade, e no celular o seletor do sistema costuma ser mais confortável.

## Decisão

1. **`<select>` nativo, com `<option>` e `<optgroup>`.** Teclado, busca por digitação, envio,
   validação e leitor de tela vêm do navegador. O Azio estiliza o campo fechado; a lista aberta tem a
   aparência do sistema e segue o tema claro ou escuro.

2. **`placeholder` cria uma opção de valor vazio.** Em campo obrigatório ela não vale como resposta e
   sai da lista; em campo opcional fica, para a pessoa desfazer a escolha.

3. **Há um contêiner em volta do `<select>`,** só para a seta seguir o tema e a direção do texto.
   `className` e `style` vão para ele, porque é ele que define a largura. É um desvio da ADR 0004: as
   demais props e a `ref` vão para o elemento nativo.

4. **Sem `multiple`.** Ele tem outra aparência e outro uso. Para várias escolhas, use um grupo de
   `Checkbox`.

## Alternativas consideradas

- **Lista própria (React Aria, Radix):** visual idêntico em todo lugar, ao custo de uma dependência
  grande e do seletor do sistema no celular.
- **`appearance: base-select`:** permite estilizar a lista aberta sem JavaScript, mas ainda não
  funciona no Firefox. Pode entrar depois como melhoria visual, sem mudar a API.

## Consequências

- A lista aberta não tem ícones, descrições nem busca com filtro. Quando isso for preciso, será um
  Combobox, com decisão própria.
- O Safari pode mostrar na lista o texto provisório (não conferido no Safari real), mesmo em campo obrigatório. A validação continua
  impedindo o envio.
- As alturas de Input e Select ficam juntas em `styles/text-control.css`.
