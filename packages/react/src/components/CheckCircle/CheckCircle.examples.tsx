import { Tooltip } from '../Tooltip/index.js';
import { CheckCircle } from './CheckCircle.js';

/** Clique para concluir. Aberto, ele fica vazio, para não parecer concluído. */
export function Default() {
  return <CheckCircle label="Concluir Enviar contrato" />;
}

export function States() {
  return (
    <div style={{ display: 'flex', gap: 'var(--azio-space-2)' }}>
      <CheckCircle label="Aberta" />
      <CheckCircle label="Concluída" defaultChecked />
      <Tooltip content="Conclua Revisar orçamento antes">
        <CheckCircle label="Bloqueada" blocked />
      </Tooltip>
    </div>
  );
}

/** Quando não usar: em formulários e para selecionar itens. Use `Checkbox`. */
export function WhenNotToUse() {
  return <CheckCircle label="Concluir Enviar contrato" />;
}
