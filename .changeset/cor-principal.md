---
'@azio-ui/react': minor
'@azio-ui/tokens': minor
---

O Azio tem uma cor própria: o verde-lima `#bdf36b`, no lugar do preto do botão principal e do azul de seleção, foco e links. Para manter as cores anteriores:

```ts
createThemeCss({
  action: '#151517',
  accent: '#1b63f2',
  dark: {
    'bg.action': '#fafafd',
    'bg.action.hover': '#e3e3e6',
    'bg.action.active': '#d3d3d6',
    'text.onAction': '#151517',
  },
});
```
