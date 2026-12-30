---
'@azio-ui/react': patch
---

Os campos funcionam com react-hook-form e Zod, com a receita no README. `focus()` em um `Fieldset` ou `RadioGroup` leva à
opção escolhida ou ao primeiro campo; antes, não fazia nada, e um erro no grupo ficava sem o foco.
