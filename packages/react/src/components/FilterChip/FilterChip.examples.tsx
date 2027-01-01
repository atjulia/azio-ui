import { Paperclip } from 'lucide-react';
import { FilterChip } from './FilterChip.js';

export function Default() {
  return <FilterChip count={4}>Atrasadas</FilterChip>;
}

/** Vários podem ficar ligados. O grupo tem um nome para o leitor de tela. */
export function Group() {
  return (
    <div
      role="group"
      aria-label="Filtrar tarefas"
      style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--azio-space-2)' }}
    >
      <FilterChip defaultPressed count={4}>
        Atrasadas
      </FilterChip>
      <FilterChip count={12}>Minhas</FilterChip>
      <FilterChip>
        <Paperclip size={14} aria-hidden="true" />
        Com anexo
      </FilterChip>
      <FilterChip defaultPressed>Sem prazo</FilterChip>
      <FilterChip disabled count={0}>
        Bloqueadas
      </FilterChip>
    </div>
  );
}

/**
 * Quando não usar: para escolher uma única opção, use `RadioGroup variant="chip"`. Para trocar de
 * seção, `Tabs`.
 */
export function WhenNotToUse() {
  return <FilterChip count={4}>Um filtro que liga e desliga</FilterChip>;
}
