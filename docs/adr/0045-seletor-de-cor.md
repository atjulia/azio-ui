# 0045 — Seletor de cor

- Status: Aceita
- Data: 2026-12-30

## Contexto

Escolher a cor de um projeto, de uma etiqueta ou de uma marca é comum em telas de configuração. O `<input type="color">` abre uma janela
diferente em cada sistema, não aceita ficar vazio e não permite sugerir cores com nome.

## Decisão

1. **`ColorPicker` é um campo, como o `DatePicker`:** o código pode ser digitado, e a amostra ao lado dele abre o painel. Assim ele tem
   rótulo, obrigatório, erro e envio como os outros campos.
2. **O código não se repete no painel.** O campo continua visível logo acima dele.
3. **O valor é `#rrggbb`, em minúsculas,** `''` quando vazio e `null` enquanto o que foi digitado não é uma cor. `A651F0` e `#fa0` são
   aceitos e escritos por extenso ao sair do campo.
4. **A validação é a do navegador,** com `pattern` (ADR 0039): `FieldError when="missing"` e `when="invalid"`.
5. **A área são dois controles deslizantes nativos,** saturação e brilho, sob um só desenho. As quatro setas funcionam nos dois, o
   foco vai para o que mudou, para o leitor de tela dizer o valor, e o Tab para uma vez só.
6. **O painel guarda o matiz.** Um cinza não tem matiz, e sem isso passar pelo branco ou pelo preto voltaria tudo para o vermelho.
7. **Cores prontas são opções com nome,** da aplicação. O Azio não traz nenhuma.
8. **O que está no painel não vai no formulário:** `form=""` tira cada controle dele.
9. **O painel é igual da direita para a esquerda.** Cores não têm direção de leitura.
10. **Bloqueado com o painel aberto, o campo fecha o painel,** como o navegador faz com os dele. Vale também para o `DatePicker` e o
    `Combobox`.
11. **O anel da cor escolhida usa a cor do texto,** e não a da própria cor: um amarelo-claro sumiria no branco.

## Alternativas consideradas

- **Botão com a amostra e o código, e o campo só no painel:** quem já tem o código precisa abrir para colar, e um botão não é
  validado pelo navegador nem recebe o foco de um erro.
- **`<input type="color">` com outra aparência:** é a opção mais leve, e continua boa quando a cor não é importante na tela.
- **Uma biblioteca, como react-colorful:** resolveria a área e o matiz. O campo, os textos em cada idioma, as cores prontas e o
  estilo continuariam aqui, e a parte que sobra é pequena.
- **Transparência e outros formatos (`rgb`, `oklch`):** ficam para quando houver um uso.

## Consequências

- Uma cor livre não garante o contraste de um texto. A documentação sugere usá-la em ícones, marcas e bordas; para as cores da marca
  na interface, `createThemeCss` (ADR 0024) já ajusta o contraste.
- `onValueChange` é chamado a cada movimento do ponteiro. Para salvar no servidor, espere a pessoa parar.
- `white`, `black` e os matizes puros aparecem escritos no CSS do painel: são as cores que a pessoa escolhe, e não as da interface.
- Não testado com leitor de tela nem em celular real.
