# 0018 — Carregamento no Button

- Status: Aceita
- Data: 2026-12-23

## Contexto

Durante uma ação demorada, o botão precisa mostrar que ela começou e impedir um segundo envio. Usar
`disabled` resolve o segundo ponto, mas tira o foco do botão: quem navega por teclado perde o lugar
na página.

## Decisão

1. **`loading` usa `aria-disabled`, não `disabled`.** O botão continua focável, e o clique é
   cancelado. Isso cobre também o Enter em um campo, porque o navegador envia o formulário clicando
   no botão de envio.
2. **O Spinner fica no lugar do conteúdo**, que continua ocupando espaço e dando o nome ao botão. A
   largura não muda.
3. **O Azio não anuncia o resultado.** A aplicação usa `role="status"` (ADR 0017).

## Alternativas consideradas

- **Spinner ao lado do texto:** mantém o texto à vista, mas empurra os elementos vizinhos.
- **Texto de carregamento embutido:** exigiria tradução dentro do Azio.

## Consequências

- `form.requestSubmit()` chamado por código não passa pelo botão e não é bloqueado.
- `loading` não substitui a proteção contra duplicidade no servidor.
