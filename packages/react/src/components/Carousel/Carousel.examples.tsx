import { Briefcase, House, Megaphone, Plane, Rocket, Users } from 'lucide-react';
import { Card, CardButton, CardDescription, CardTitle } from '../Card/index.js';
import { IconTile } from '../IconTile/index.js';
import { Carousel } from './Carousel.js';

const templates = [
  { name: 'Lançamento', text: 'Do plano ao dia da estreia.', color: 'blue', icon: <Rocket /> },
  { name: 'Campanha', text: 'Canais, peças e datas.', color: 'orange', icon: <Megaphone /> },
  { name: 'Viagem', text: 'Roteiro, reservas e malas.', color: 'cyan', icon: <Plane /> },
  { name: 'Mudança', text: 'O que levar e o que avisar.', color: 'green', icon: <House /> },
  { name: 'Equipe nova', text: 'Primeiros 30 dias.', color: 'pink', icon: <Users /> },
  { name: 'Cliente', text: 'Da proposta à entrega.', color: 'teal', icon: <Briefcase /> },
] as const;

/** Setas onde há mouse; gesto no celular. A borda esmaecida mostra que há mais. */
export function Default() {
  return (
    <Carousel title="Modelos" previousLabel="Anteriores" nextLabel="Próximos">
      {templates.map(({ name, text, color, icon }) => (
        <Card key={name} color={color}>
          <IconTile color={color}>{icon}</IconTile>
          <CardTitle>
            <CardButton>{name}</CardButton>
          </CardTitle>
          <CardDescription>{text}</CardDescription>
        </Card>
      ))}
    </Carousel>
  );
}

/** `--azio-carousel-item-width` muda a largura dos itens. */
export function ItemWidth() {
  return (
    <Carousel
      title="Modelos"
      previousLabel="Anteriores"
      nextLabel="Próximos"
      style={{ '--azio-carousel-item-width': '22rem' } as React.CSSProperties}
    >
      {templates.map(({ name, text, color, icon }) => (
        <Card key={name} color={color}>
          <IconTile color={color}>{icon}</IconTile>
          <CardTitle>
            <CardButton>{name}</CardButton>
          </CardTitle>
          <CardDescription>{text}</CardDescription>
        </Card>
      ))}
    </Carousel>
  );
}

/** Quando não usar: se todos precisam ver todos os itens. O que fica fora da tela é pouco visto. */
export function WhenNotToUse() {
  return (
    <Carousel title="Cabe tudo: sem setas" previousLabel="Anteriores" nextLabel="Próximos">
      {[
        <Card key="a">
          <CardTitle>Um item</CardTitle>
        </Card>,
      ]}
    </Carousel>
  );
}
