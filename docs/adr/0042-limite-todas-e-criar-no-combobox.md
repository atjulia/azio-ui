# 0042 — Combobox: limite, selecionar todas e criar

- Status: Aceita
- Data: 2026-12-30

## Contexto

A ADR 0037 deixou três pedidos comuns para depois: limitar a quantidade, escolher tudo de uma vez e criar o que não está na
lista.

## Decisão

1. **As ações são itens da própria lista.** “Selecionar todas” é o primeiro, e “Criar” é o último. O teclado e o leitor de tela
   chegam a elas do mesmo jeito que às opções, sem outra parada no Tab.
2. **Enter nunca escolhe tudo por acidente.** Durante a busca, o destaque começa no primeiro resultado, abaixo de “Selecionar
   todas”.
3. **Tab e sair do campo não executam ações.** Quem segue para o próximo campo não pode criar nada sem perceber.

Limite (`max` e `maxMessage`, com `multiple`):

4. **No limite, as outras opções ficam indisponíveis, e a lista diz por quê,** na tela e no leitor de tela. Bloquear sem explicar
   parece defeito.
5. **Um valor acima do limite, vindo da aplicação, é mantido.** Só dá para diminuir.

Selecionar todas (`selectAllLabel`, com `multiple`):

6. **Vale para o que está na lista.** Durante uma busca, são só os resultados, e o texto recebe a quantidade para isso ficar
   claro.
7. **Com todas escolhidas, o mesmo item desfaz.** Opções indisponíveis não entram nem saem.
8. **Não aparece com `max`,** nem quando há uma opção só.

Criar (`createLabel` e `onCreate`, com escolha única ou múltipla):

9. **Quem cria é a aplicação.** O Combobox passa o texto, e ela acrescenta a opção em `options` e em `value`, na hora ou depois
   de um diálogo que peça o resto. Por isso, `value` precisa ser controlado.
10. **Não aparece se já existe uma opção com o mesmo nome,** sem olhar maiúsculas. Acentos contam: “Avó” não é “Avô”.
11. **Sem nenhum resultado, criar vira o destaque,** e Enter cria.

## Alternativas consideradas

- **Botões acima ou abaixo da lista:** pediriam mais paradas no Tab, ou setas que saem da lista.
- **Aceitar qualquer texto ao sair do campo:** erros de digitação virariam opções.
- **`onCreate` devolver o novo `value`:** só serviria quando a criação é imediata.
- **Trocar as escolhidas pela última ao passar do limite:** a pessoa perderia uma escolha sem ver.

## Consequências

- “Selecionar todas” com `onQueryChange` escolhe só o que o servidor já devolveu.
- Um `Combobox` com centenas de escolhidas fica muito alto. Para “todas, menos algumas”, prefira uma lista com `Checkbox`.
- Não testado com leitor de tela nem em celular real.
