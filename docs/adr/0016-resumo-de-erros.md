# 0016 — Resumo de erros do formulário

- Status: Aceita, revista em parte pela [ADR 0040](0040-avisos-grupo-obrigatorio-e-resumo-automatico.md): sem
  `errors`, o resumo acha os erros sozinho
- Data: 2026-12-23

## Contexto

A ADR 0007 deixou os erros de campo sem anúncio automático e adiou o resumo no envio. Sem ele, quem
envia um formulário longo com erros pode não perceber que nada aconteceu: o erro está fora da tela,
e o leitor de tela não diz nada.

## Decisão

1. **`ErrorSummary` recebe os erros prontos** (`{ fieldId, message }[]`). O Azio não valida nem
   conhece a biblioteca de formulário.
2. **O foco vai para o resumo a cada envio com erros**, controlado por `submitCount`. A prop é
   obrigatória porque, sem o foco, o resumo não é anunciado. Mudar os erros sem novo envio não move
   o foco: ninguém é interrompido enquanto digita.
3. **Sem `role="alert"`.** O foco já anuncia o resumo; os dois juntos fazem a leitura repetir.
4. **Cada erro é um link para o campo.** O clique foca o controle e rola até o rótulo, sem mudar a
   URL. Em um grupo, o foco vai para o primeiro controle habilitado.
5. **O resumo não substitui o `FieldError`.** Os dois aparecem, com o mesmo texto.

## Alternativas consideradas

- **Coletar os erros dos `Field` pelo contexto:** dispensa a lista, mas exige um componente
  `Form`, depende da ordem de montagem e esconde de onde vem cada texto.
- **Focar o primeiro campo com erro:** mais simples e suficiente em formulários curtos, mas não
  mostra quantos erros existem.
- **Focar sempre que a lista mudar:** dispensa `submitCount`, mas rouba o foco em formulários que
  validam durante a digitação e não refoca quando o envio repete os mesmos erros.

## Consequências

- Cada campo listado precisa de um `id` explícito no `Field`, `Fieldset` ou `RadioGroup`.
- Em validação assíncrona, `submitCount` só pode mudar junto com os erros.
- O título é um `h2`, como o do Dialog.
