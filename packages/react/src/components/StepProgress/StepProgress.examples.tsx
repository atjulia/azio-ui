import { StepProgress } from './StepProgress.js';

const steps = [
  { total: 3, done: 3 },
  { total: 5, done: 0, active: true },
  { total: 4, done: 1 },
  { total: 2, done: 0 },
];

export function Default() {
  return <StepProgress label="4 de 14 tarefas" steps={steps} />;
}

export function Colors() {
  return (
    <div style={{ display: 'grid', gap: 'var(--azio-space-5)' }}>
      {(['blue', 'cyan', 'teal', 'green', 'orange', 'pink', 'purple'] as const).map((color) => (
        <StepProgress key={color} label="4 de 14 tarefas" steps={steps} color={color} />
      ))}
    </div>
  );
}
