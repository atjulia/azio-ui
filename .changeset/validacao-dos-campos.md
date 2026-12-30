---
'@azio-ui/react': minor
---

`FieldError` tem `when="missing"` e `when="invalid"`: a mensagem da aplicação aparece no lugar do balão do navegador, em
todos os campos, sem estado nem código de validação. Um campo com erro em uma aba escondida ou em uma seção fechada agora
aparece ao enviar o formulário; antes, o envio parava sem dizer nada.
