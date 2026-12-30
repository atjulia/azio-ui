# 0041 — Campo numérico e contador de caracteres

- Status: Aceita
- Data: 2026-12-30

## Contexto

`<input type="number">` não serve para dinheiro: não mostra o separador de milhar, muda o valor com a roda do mouse, aceita
`e`, e a vírgula depende do idioma do navegador, e não do idioma da página. Cada tela acabava com a própria máscara.

`maxLength` corta um texto colado sem avisar ninguém.

## Decisão

`NumberInput`:

1. **O valor é um número ou `null`,** nunca o texto. Em um formulário, `name` envia `1234.5`, sem símbolo nem milhar.
2. **Tudo que depende do idioma vem do `Intl`:** separadores, casas da moeda, símbolo, o lado em que ele fica e o nome que o
   leitor de tela lê. `locale` é obrigatório, como no `DatePicker`: servidor e navegador precisam escrever a mesma coisa.
3. **Um componente para número, moeda e unidade.** `currency`, `unit` e `decimals` mudam só o formato.
4. **O texto só é organizado ao sair do campo.** Durante a digitação, nada pula nem muda o cursor de lugar. Ao voltar, os
   pontos de milhar saem, para editar sem esbarrar neles.
5. **O ponto do teclado numérico vale como decimal** quando não pode ser milhar: `10.50` em português é dez e cinquenta.
6. **Nada é arredondado em silêncio.** Casas a mais são um valor inválido, que a pessoa corrige.
7. **`min` começa em zero.** Um negativo sem querer em um preço é mais comum do que um negativo de propósito. Com `min`
   negativo, o sinal é aceito, e o celular abre um teclado que tem o sinal.
8. **A validação é a do navegador** (ADR 0039): `FieldError when="missing"` e `when="invalid"`.

`FieldCounter`:

9. **O contador deixa passar do limite.** O navegador não envia até caber, e nada do que foi colado se perde.
10. **O leitor de tela lê quantos faltam junto com o campo** e de novo, depois de uma pausa, só nos últimos 20%. Anunciar cada
    letra atrapalharia quem digita.

## Alternativas consideradas

- **Máscara que escreve da direita para a esquerda, como no caixa eletrônico:** `1` vira `0,01`. É rápida para quem conhece, mas
  confunde ao editar o meio do valor e não serve para quantidade nem porcentagem.
- **Formatar a cada letra:** o cursor precisa ser recalculado sempre, e o leitor de tela relê o campo inteiro.
- **Valor em centavos:** evita as contas com vírgula, mas cada moeda tem um número de casas. Fica com a aplicação.
- **Biblioteca de máscara:** o `Intl` já conhece os idiomas e as moedas.
- **Botões de mais e menos:** úteis em quantidades pequenas, e um peso a mais em todo o resto. Podem ser acrescentados depois.

## Consequências

- Os números são os do JavaScript: até 15 algarismos. Somar valores com vírgula pede o mesmo cuidado de sempre.
- CPF, CEP, telefone e cartão não são números: use `Input` com `inputMode="numeric"`.
- A caixa que parece um `Input` e tem algo dentro (`.azio-text-box`) saiu do `Combobox` para `styles/text-control.css`.
- Não testado em celular real nem com leitor de tela.
