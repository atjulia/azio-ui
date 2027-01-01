import { Globe, Megaphone, Trash2 } from 'lucide-react';
import { Badge } from '../Badge/Badge.js';
import { IconButton } from '../IconButton/IconButton.js';
import { IconTile } from '../IconTile/IconTile.js';
import { StepProgress } from '../StepProgress/StepProgress.js';
import {
  Card,
  CardButton,
  CardDescription,
  CardFooter,
  CardHeader,
  CardLink,
  CardMedia,
  CardTitle,
} from './Card.js';

export function Default() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Plano atual</CardTitle>
        <Badge variant="success">Ativo</Badge>
      </CardHeader>
      <CardDescription>Projetos sem limite e até 10 pessoas.</CardDescription>
      <CardFooter>Renova em 12 de março</CardFooter>
    </Card>
  );
}

/** A cor separa assuntos e é só decorativa: o assunto também aparece no texto. */
export function WithColor() {
  return (
    <Card color="blue">
      <CardHeader>
        <IconTile color="blue">
          <Megaphone />
        </IconTile>
        <CardTitle>Marketing</CardTitle>
      </CardHeader>
      <CardDescription>4 projetos em andamento</CardDescription>
    </Card>
  );
}

/** Opcional: com `gradient`, a cor também tinge o topo do cartão. */
export function WithGradient() {
  return (
    <Card color="blue" gradient>
      <CardHeader>
        <IconTile color="blue">
          <Megaphone />
        </IconTile>
        <CardTitle>Marketing</CardTitle>
      </CardHeader>
      <CardDescription>4 projetos em andamento</CardDescription>
    </Card>
  );
}

/**
 * O cartão inteiro abre o projeto, e o botão de excluir continua separado, com o mouse e com o
 * teclado. Use `CardLink` para ir a outra página e `CardButton` para abrir algo na mesma.
 */
export function Interactive() {
  return (
    <div style={{ display: 'grid', gap: 'var(--azio-space-4)' }}>
      <Card color="green">
        <CardHeader>
          <IconTile color="green">
            <Globe />
          </IconTile>
          <CardTitle>
            <CardLink href="#site-novo">Site novo</CardLink>
          </CardTitle>
          <IconButton size="sm" label="Excluir Site novo" onClick={() => {}}>
            <Trash2 />
          </IconButton>
        </CardHeader>
        <CardDescription>Mais rápido e mais fácil de atualizar.</CardDescription>
        <StepProgress steps={[{ total: 5, done: 3 }]} />
        <CardFooter>3 de 5 tarefas · Atualizado hoje</CardFooter>
      </Card>
      <Card>
        <CardTitle>
          <CardButton onClick={() => {}}>Ver detalhes da entrega</CardButton>
        </CardTitle>
        <CardDescription>Abre na mesma página.</CardDescription>
      </Card>
    </div>
  );
}

/** Desenho de exemplo, para o exemplo não depender de uma imagem externa. */
const COVER = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#7dd3fc"/><stop offset="1" stop-color="#6366f1"/></linearGradient></defs><rect width="640" height="480" fill="url(#g)"/><circle cx="470" cy="190" r="64" fill="#fff" opacity=".7"/></svg>',
)}`;

/**
 * `CardMedia` leva a imagem até a borda: no topo, se vier primeiro, ou embaixo, se vier por último. Com
 * `aspectRatio`, imagens de formatos diferentes são cortadas no mesmo tamanho. Se a imagem só enfeita,
 * use `alt=""`; se informa algo, descreva.
 */
export function WithMedia() {
  return (
    <Card>
      <CardMedia style={{ aspectRatio: '16 / 9' }}>
        <img src={COVER} alt="" />
      </CardMedia>
      <CardHeader>
        <CardTitle>
          <CardLink href="#encontro">Encontro de design</CardLink>
        </CardTitle>
        <Badge>Novo</Badge>
      </CardHeader>
      <CardDescription>Uma tarde de conversas sobre produto e acessibilidade.</CardDescription>
      <CardFooter>12 de março · Florianópolis</CardFooter>
    </Card>
  );
}

/** `size="sm"` tem menos espaço e título menor, para listas densas e painéis laterais. */
export function Small() {
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>Plano atual</CardTitle>
        <Badge variant="success">Ativo</Badge>
      </CardHeader>
      <CardDescription>Projetos sem limite e até 10 pessoas.</CardDescription>
      <CardFooter>Renova em 12 de março</CardFooter>
    </Card>
  );
}

/** Quando não usar: um texto corrido não precisa de moldura. Títulos e espaço já o separam. */
export function WhenNotToUse() {
  return (
    <section>
      <h2 style={{ margin: 0, fontSize: 'var(--azio-font-size-lg)' }}>Sobre o projeto</h2>
      <p>Refazer o site para ficar mais rápido e mais fácil de atualizar.</p>
    </section>
  );
}
