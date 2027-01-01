import { ProgressRing } from './ProgressRing.js';

export function Default() {
  return (
    <ProgressRing label="Site novo" value={3} max={5} valueText="60%">
      60%
    </ProgressRing>
  );
}

export function Sizes() {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 'var(--azio-space-5)',
      }}
    >
      <ProgressRing label="Site novo" value={3} max={5} valueText="60%" size="sm">
        60%
      </ProgressRing>
      <ProgressRing label="Site novo" value={3} max={5} valueText="60%">
        60%
      </ProgressRing>
      <ProgressRing label="Site novo" value={3} max={5} valueText="60%" size="lg" color="green">
        60%
      </ProgressRing>
    </div>
  );
}

/** Do zero ao fim. Em zero, o círculo fica vazio. */
export function Values() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--azio-space-5)' }}>
      {[0, 25, 75, 100].map((value) => (
        <ProgressRing
          key={value}
          label="Progresso"
          value={value}
          valueText={`${value}%`}
          color="teal"
        >
          {value}%
        </ProgressRing>
      ))}
    </div>
  );
}

/** Quando não usar: em listas para comparar itens. Barras alinhadas são mais fáceis de comparar. */
export function WhenNotToUse() {
  return (
    <ProgressRing label="Site novo" value={3} max={5} valueText="60%">
      60%
    </ProgressRing>
  );
}
