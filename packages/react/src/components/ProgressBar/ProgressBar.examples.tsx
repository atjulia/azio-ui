import { ProgressBar } from './ProgressBar.js';

export function Default() {
  return <ProgressBar label="Armazenamento" value={6.5} max={10} valueText="6,5 de 10 GB" />;
}

/** Um trecho para cada parte, com largura proporcional ao tamanho dela. */
export function Segmented() {
  return (
    <ProgressBar
      label="Lançamento do site"
      valueText="9 de 16 tarefas"
      parts={[
        { total: 4, done: 4, color: 'green' },
        { total: 7, done: 4, color: 'blue' },
        { total: 5, done: 1, color: 'orange' },
      ]}
    />
  );
}

/** Com o nome só para o leitor de tela, quando ele já aparece ao lado. */
export function LabelHidden() {
  return (
    <ProgressBar label="Armazenamento" value={6.5} max={10} valueText="6,5 de 10 GB" labelHidden />
  );
}

export function Colors() {
  return (
    <div style={{ display: 'grid', gap: 'var(--azio-space-5)' }}>
      {(['blue', 'cyan', 'teal', 'green', 'orange', 'pink', 'purple'] as const).map(
        (color, index) => (
          <ProgressBar
            key={color}
            color={color}
            label={`Projeto ${index + 1}`}
            value={(index + 1) * 15}
            valueText={`${(index + 1) * 15}%`}
          />
        ),
      )}
    </div>
  );
}

/** Quando não usar: para as etapas de um processo, `StepProgress`; para esperar, `Spinner`. */
export function WhenNotToUse() {
  return <ProgressBar label="Quanto já foi feito" value={6.5} max={10} valueText="6,5 de 10 GB" />;
}
