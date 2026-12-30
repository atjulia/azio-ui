---
'@azio-ui/react': patch
---

Valores inesperados deixaram de quebrar a tela: progresso com um número inválido, `Pagination` além da última página,
`Tabs` com uma aba que não existe, `ErrorSummary` com dois erros no mesmo campo e `Avatar` sem nome. Um `Fieldset` desabilitado agora
desabilita também os grupos dentro dele.

Escolher um item do `Menu` antes de ele terminar de abrir não causa mais um erro no Chromium quando o botão tem `Tooltip`.
