import { useState } from 'react';
import { Button } from '../Button/index.js';
import { Pagination } from './Pagination.js';

/** Os botões ficam no mesmo lugar em todas as páginas. Em telas pequenas, os textos viram só setas. */
export function Default() {
  const [page, setPage] = useState(5);
  return (
    <Pagination
      label="Páginas de pedidos"
      pageCount={12}
      previousLabel="Anterior"
      nextLabel="Próxima"
      getPageLabel={(page) => `Página ${page}`}
      page={page}
      onPageChange={setPage}
    />
  );
}

/** Com `getHref`, cada página tem um endereço, que pode ser salvo e aberto em outra aba. */
export function Links() {
  return (
    <Pagination
      label="Páginas de pedidos"
      page={1}
      pageCount={12}
      previousLabel="Anterior"
      nextLabel="Próxima"
      getPageLabel={(page) => `Página ${page}`}
      getHref={(page) => `#pagina-${page}`}
    />
  );
}

/** Com um roteador, `render` recebe a página: `(props, page) => <Link {...props} to={…} />`. */
export function Router() {
  return (
    <Pagination
      label="Páginas de pedidos"
      page={2}
      pageCount={3}
      previousLabel="Anterior"
      nextLabel="Próxima"
      getPageLabel={(page) => `Página ${page}`}
      render={(props, page) => (
        <a {...props} href={`#pagina-${page}`}>
          {props.children}
        </a>
      )}
    />
  );
}

/** `siblings` muda quantas páginas aparecem de cada lado da atual. */
export function MorePages() {
  return (
    <Pagination
      label="Páginas de pedidos"
      page={20}
      pageCount={40}
      previousLabel="Anterior"
      nextLabel="Próxima"
      getPageLabel={(page) => `Página ${page}`}
      siblings={2}
    />
  );
}

/** Quando não usar: nas etapas de um formulário, use `Button`, que diz o que acontece. */
export function WhenNotToUse() {
  return (
    <div style={{ display: 'flex', gap: 'var(--azio-space-2)' }}>
      <Button variant="secondary">Voltar</Button>
      <Button>Continuar para o pagamento</Button>
    </div>
  );
}
