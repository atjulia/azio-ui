import { Card, CardHeader, CardTitle } from '../Card/Card.js';
import { ProgressRings } from './ProgressRings.js';
import type { ProgressRingsItem } from './ProgressRings.js';

const data: ProgressRingsItem[] = [
  { label: 'Movimento', value: 360, max: 600, valueText: '360 kcal', color: 'pink' },
  { label: 'Exercício', value: 13, max: 30, valueText: '13 min', color: 'green' },
  { label: 'Corrida', value: 3.6, max: 5, valueText: '3,6 km', color: 'blue' },
];

/** Um anel para cada meta, do lado de fora para o de dentro. O `max` de cada item é a meta. */
export function Default() {
  return <ProgressRings label="Atividade de hoje" data={data} />;
}

export function InCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Atividade</CardTitle>
      </CardHeader>
      <ProgressRings label="Atividade de hoje" data={data} />
    </Card>
  );
}

/** Do zero ao fim. Em 95%, ainda dá para ver que falta. Acima da meta, o anel fica completo e o texto diz quanto foi. */
export function Values() {
  return (
    <ProgressRings
      label="Metas do mês"
      data={[
        { label: 'Vendas', value: 95, valueText: '95%' },
        { label: 'Visitas', value: 130, valueText: '130%' },
        { label: 'Contratos', value: 4, valueText: '4%' },
        { label: 'Indicações', value: 0, valueText: '0%' },
      ]}
      size="md"
      legend="list"
    />
  );
}

/** Com algo no meio, como o número principal, os anéis afinam para deixar espaço. */
export function WithCenter() {
  return (
    <ProgressRings label="Atividade de hoje" data={data}>
      56%
    </ProgressRings>
  );
}

/** Quando não usar: para uma meta só, use `ProgressRing`; para comparar várias, `ProgressBar`. */
export function WhenNotToUse() {
  return (
    <ProgressRings
      label="Atividade de hoje"
      data={[{ label: 'Movimento', value: 360, max: 600, valueText: '360 kcal' }]}
    />
  );
}
