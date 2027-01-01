import { List, ListRow } from '../List/index.js';
import { Skeleton } from './Skeleton.js';

export function Default() {
  return <Skeleton style={{ inlineSize: '60%' }} />;
}

export function Shapes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--azio-space-4)', maxInlineSize: '20rem' }}>
      <Skeleton shape="block" style={{ blockSize: 120 }} />
      <Skeleton shape="circle" style={{ inlineSize: 40 }} />
      <div>
        <Skeleton />
        <Skeleton style={{ inlineSize: '70%' }} />
      </div>
    </div>
  );
}

/** Tem a forma do que vai chegar, e a tela não pula. O aviso para o leitor de tela é da aplicação. */
export function InAList() {
  return (
    <div aria-busy="true">
      <List aria-label="Tarefas">
        {['55%', '70%', '40%'].map((width) => (
          <ListRow key={width} start={<Skeleton shape="circle" style={{ inlineSize: 24 }} />}>
            <Skeleton style={{ inlineSize: width }} />
            <Skeleton style={{ inlineSize: '25%' }} />
          </ListRow>
        ))}
      </List>
    </div>
  );
}

/** Quando não usar: em esperas curtas ou dentro de um botão. Use `Spinner` ou `loading`. */
export function WhenNotToUse() {
  return <Skeleton style={{ inlineSize: '60%' }} />;
}
