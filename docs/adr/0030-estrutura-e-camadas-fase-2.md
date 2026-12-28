# 0030 — Cartão, Drawer, popover e estrutura da aplicação

- Status: Aceita
- Data: 2026-12-28

## Contexto

A fase 2 traz o que organiza uma tela: cartões, janelas, painel de edição com aviso de mudança não salva e o
menu da aplicação.

## Decisão

1. **O cartão que abre algo tem um link ou botão no título,** cuja área cobre o cartão. Os outros botões ficam
   por cima. Nada de botão dentro de link, e o leitor de tela lê só o título, não o cartão inteiro.
2. **`DialogHeader` gruda no topo,** como `DialogActions` já faz embaixo. Quem rola continua sendo o diálogo:
   com o foco em qualquer botão, as setas do teclado rolam o texto.
3. **`ConfirmDialog` é sempre para o que destrói algo,** e o foco começa em Cancelar. A senha ou o texto exigido
   entram como `children`, porque só a aplicação sabe conferi-los. Os campos são limpos ao fechar.
4. **`Drawer` é um `Dialog` que entra por uma borda da tela:** `side` é `end`, `start` ou `bottom`, e `size` muda
   a largura ou, embaixo, a altura máxima. Foco, Esc e fundo inerte são os do `Dialog`. O clique no fundo fecha,
   ao contrário do `Dialog`, porque `confirmClose` protege o que foi digitado.
5. **O painel de baixo pode ser arrastado para fechar.** Esc e o botão de fechar fazem o mesmo para quem não
   arrasta (WCAG 2.5.7).
6. **A pergunta "Sair sem salvar?" fica no próprio painel,** no lugar do rodapé, e não em outra janela por cima.
   Esc volta para a edição. Sem `DrawerConfirm`, `confirmClose` não bloqueia: a pessoa nunca fica presa.
7. **`Popover` segue a ADR 0013.** O foco vai para o painel, e não para o primeiro campo, para o celular não abrir
   o teclado sozinho. Título, descrição e rodapé são peças opcionais.
8. **`AppShell` tem uma navegação só.** Abaixo de 48rem, o CSS leva os mesmos links para uma barra embaixo.
   A largura inclui o zoom: a 200% em uma tela de 1280 px, aparece a barra.
9. **`NavSubmenu` abre outros itens embaixo ou, sem espaço, em um painel flutuante:** com o menu recolhido e na
   barra do celular. É um botão, não um link: o mesmo item não pode abrir a lista e trocar de página.
10. **`AppShellUser` é um `Menu`.** A aplicação escolhe a imagem, a segunda linha e as ações.
11. **A página é uma folha sobre o fundo da aplicação,** e o item atual do menu tem o material dela. O cartão que
    abre algo se eleva ao passar o mouse: a sombra continua só no que sai da página (ADR 0022).

## Alternativas consideradas

- **Cartão inteiro como link:** botão dentro de link é HTML inválido e confunde o leitor de tela.
- **`DialogBody` com rolagem própria:** com o foco no rodapé, o teclado não rolaria o texto.
- **Nomes `Rollover` e `Sheet`:** "rollover", em inglês, costuma ser o efeito de passar o mouse. `Drawer` é o nome
  mais reconhecido para um painel que entra pela borda.
- **`side` no `Dialog`:** a confirmação de saída complicaria a API de quem só quer uma janela.
- **Dois menus, um para cada tamanho de tela:** links repetidos no HTML e duas listas para manter iguais.

## Consequências

- Não dá para selecionar o texto de um cartão que abre algo.
- `confirmClose` não cobre fechar a aba do navegador, que exige `beforeunload` na aplicação.
- A barra de baixo mostra cerca de cinco itens. Com mais, ela rola para o lado.
- `Avatar` e `IconTile`, da fase 3, vieram antes porque o menu e os cartões precisam deles.
- No celular, a navegação vem antes do conteúdo no teclado e no leitor de tela, embora apareça embaixo. O link
  de pular leva direto ao conteúdo.
