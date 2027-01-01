import { Inbox, SearchX } from 'lucide-react';
import { Button } from '../Button/index.js';
import { EmptyState, ErrorState } from './EmptyState.js';

export function Default() {
  return (
    <EmptyState
      icon={<Inbox size={20} />}
      title="Nenhuma tarefa ainda"
      description="Crie a primeira para acompanhar o que falta fazer neste projeto."
    >
      <Button>Nova tarefa</Button>
    </EmptyState>
  );
}

/** Uma busca sem resultado oferece um jeito de voltar. */
export function NoResults() {
  return (
    <EmptyState
      icon={<SearchX size={20} />}
      title="Nada encontrado para “orçamento”"
      description="Confira a escrita ou remova os filtros."
    >
      <Button variant="secondary">Limpar filtros</Button>
    </EmptyState>
  );
}

/** `ErrorState`: o conteúdo não carregou. É anunciado quando aparece. */
export function Error() {
  return (
    <ErrorState
      title="Não foi possível carregar as tarefas"
      description="Confira sua conexão. O que você já salvou está seguro."
      retryLabel="Tentar de novo"
      onRetry={() => {}}
    />
  );
}

/** Quando não usar: se o conteúdo continua na tela, mostre o problema com `Alert`. */
export function WhenNotToUse() {
  return (
    <EmptyState
      icon={<Inbox size={20} />}
      title="Nenhuma tarefa ainda"
      description="Crie a primeira para acompanhar o que falta fazer neste projeto."
    >
      <Button>Nova tarefa</Button>
    </EmptyState>
  );
}
