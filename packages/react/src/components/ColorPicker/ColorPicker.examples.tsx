import { Folder } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../Button/Button.js';
import { Card } from '../Card/Card.js';
import { Field, FieldDescription, FieldError } from '../Field/Field.js';
import { IconTile } from '../IconTile/IconTile.js';
import { Label } from '../Label/Label.js';
import { Separator } from '../Separator/Separator.js';
import { ColorPicker } from './ColorPicker.js';

const swatches = [
  { value: '#0090ff', label: 'Azul' },
  { value: '#1ab2f5', label: 'Azul-claro' },
  { value: '#12b5a5', label: 'Verde-água' },
  { value: '#5fc98c', label: 'Verde' },
  { value: '#e9b100', label: 'Amarelo' },
  { value: '#f58a2c', label: 'Laranja' },
  { value: '#f03e9e', label: 'Rosa' },
  { value: '#a651f0', label: 'Roxo' },
];

/**
 * Clique na amostra para abrir o painel, ou digite o código no campo: `#A651F0`, `a651f0` e `#fa0` valem. O
 * valor é sempre um texto `#rrggbb`, em minúsculas. Na área, as quatro setas movem a cor, e com Shift ela
 * anda de 10 em 10.
 */
export function Default() {
  return (
    <Field>
      <Label>Cor do projeto</Label>
      <ColorPicker
        openLabel="Escolher uma cor"
        saturationLabel="Saturação"
        brightnessLabel="Brilho"
        hueLabel="Matiz"
        swatchesLabel="Cores prontas"
        swatches={swatches}
        defaultValue="#a651f0"
      />
    </Field>
  );
}

/**
 * Em uma linha de configuração, com a cor aplicada na hora. Uma cor livre não garante o contraste de um
 * texto: use-a em ícones, marcas e bordas, com o nome ao lado.
 */
export function InSettings() {
  const [value, setValue] = useState<string | null>('#a651f0');
  // While a code is being typed, the last color stays.
  const [color, setColor] = useState('#a651f0');
  return (
    <Card>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 'var(--azio-space-3)',
          alignItems: 'center',
        }}
      >
        <IconTile
          style={{ color, backgroundColor: `color-mix(in oklab, ${color} 16%, transparent)` }}
        >
          <Folder />
        </IconTile>
        <div style={{ flex: '1 1 10rem' }}>
          <div>Site novo</div>
          <div style={{ color: 'var(--azio-color-text-subtle)' }}>
            A cor do projeto nas listas e no quadro
          </div>
        </div>
        <ColorPicker
          openLabel="Escolher uma cor"
          saturationLabel="Saturação"
          brightnessLabel="Brilho"
          hueLabel="Matiz"
          swatchesLabel="Cores prontas"
          swatches={swatches}
          size="sm"
          aria-label="Cor do projeto"
          value={value}
          onValueChange={(next) => {
            setValue(next);
            if (next) setColor(next);
          }}
          style={{ inlineSize: '7.5rem' }}
        />
      </div>
      <Separator style={{ marginBlock: 'var(--azio-space-4)' }} />
      <div style={{ display: 'flex', gap: 'var(--azio-space-2)', alignItems: 'center' }}>
        <Folder aria-hidden="true" size={16} color={color} />
        Site novo tem 3 tarefas para hoje
      </div>
    </Card>
  );
}

/** Sem `swatches`, só a área e a barra de matiz. Vazio, a amostra aparece riscada. */
export function WithoutSwatches() {
  return (
    <Field>
      <Label>Cor de fundo</Label>
      <ColorPicker
        openLabel="Escolher uma cor"
        saturationLabel="Saturação"
        brightnessLabel="Brilho"
        hueLabel="Matiz"
      />
      <FieldDescription>Sem uma cor, o fundo é o da página.</FieldDescription>
    </Field>
  );
}

/**
 * Em um formulário, o navegador não envia um código errado nem um campo obrigatório vazio. Experimente
 * `#a65` e depois `#a651`.
 */
export function InForm() {
  return (
    <form
      onSubmit={(event) => event.preventDefault()}
      style={{ display: 'grid', gap: 'var(--azio-space-4)', justifyItems: 'start' }}
    >
      <Field required style={{ inlineSize: '100%' }}>
        <Label>Cor da marca</Label>
        <ColorPicker
          openLabel="Escolher uma cor"
          saturationLabel="Saturação"
          brightnessLabel="Brilho"
          hueLabel="Matiz"
          swatchesLabel="Cores prontas"
          swatches={swatches}
          name="brand"
        />
        <FieldError when="missing">Digite ou escolha a cor da marca.</FieldError>
        <FieldError when="invalid">Digite um código como #A651F0.</FieldError>
      </Field>
      <Button type="submit">Salvar</Button>
    </form>
  );
}

export function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--azio-space-3)' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <ColorPicker
          key={size}
          openLabel="Escolher uma cor"
          saturationLabel="Saturação"
          brightnessLabel="Brilho"
          hueLabel="Matiz"
          swatchesLabel="Cores prontas"
          swatches={swatches}
          size={size}
          defaultValue="#12b5a5"
          aria-label={`Cor, tamanho ${size}`}
        />
      ))}
    </div>
  );
}

/** `readOnly` mostra a cor e deixa copiar o código. `disabled` tira o campo do formulário. */
export function States() {
  return (
    <div style={{ display: 'grid', gap: 'var(--azio-space-3)' }}>
      <ColorPicker
        openLabel="Escolher uma cor"
        saturationLabel="Saturação"
        brightnessLabel="Brilho"
        hueLabel="Matiz"
        swatchesLabel="Cores prontas"
        swatches={swatches}
        readOnly
        defaultValue="#f58a2c"
        aria-label="Cor, somente leitura"
      />
      <ColorPicker
        openLabel="Escolher uma cor"
        saturationLabel="Saturação"
        brightnessLabel="Brilho"
        hueLabel="Matiz"
        swatchesLabel="Cores prontas"
        swatches={swatches}
        disabled
        defaultValue="#f58a2c"
        aria-label="Cor, desabilitada"
      />
      <ColorPicker
        openLabel="Escolher uma cor"
        saturationLabel="Saturação"
        brightnessLabel="Brilho"
        hueLabel="Matiz"
        swatchesLabel="Cores prontas"
        swatches={swatches}
        invalid
        defaultValue="#f58a2c"
        aria-label="Cor, com erro"
      />
    </div>
  );
}
