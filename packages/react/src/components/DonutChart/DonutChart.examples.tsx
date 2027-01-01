import { Card, CardHeader, CardTitle } from '../Card/Card.js';
import { DonutChart } from './DonutChart.js';

const storage = [
  { label: 'Fotos', value: 48, valueText: '48 GB' },
  { label: 'Aplicativos', value: 26, valueText: '26 GB' },
  { label: 'Vídeos', value: 18, valueText: '18 GB' },
  { label: 'Outros', value: 6, valueText: '6 GB' },
];

/** O `max` é o todo, e o que falta fica vazio. Passe o mouse em uma parte ou no nome dela para destacá-la. */
export function Default() {
  return (
    <DonutChart label="Uso do armazenamento" data={storage} max={128}>
      98 GB
    </DonutChart>
  );
}

/**
 * Com `max` em cada parte, ela mostra quanto falta para o próprio limite. O `color` mantém a cor de cada uma quando a
 * lista muda.
 */
export function PartsWithLimit() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Qualidade do sono</CardTitle>
      </CardHeader>
      <DonutChart
        label="Qualidade do sono, por critério"
        data={[
          { label: 'Hora de dormir', value: 22, max: 30, valueText: '22/30', color: 'pink' },
          { label: 'Interrupções', value: 20, max: 20, valueText: '20/20', color: 'blue' },
          { label: 'Duração', value: 44, max: 50, valueText: '44/50', color: 'purple' },
        ]}
      >
        86
      </DonutChart>
    </Card>
  );
}

export function LegendAsCards() {
  return (
    <DonutChart label="Uso do armazenamento" data={storage} max={128} legend="cards">
      98 GB
    </DonutChart>
  );
}

/** Sem a legenda na tela, mostre os nomes e os valores em outro lugar. O leitor de tela continua lendo todos. */
export function HiddenLegend() {
  return (
    <DonutChart label="Uso do armazenamento" data={storage} max={128} legend="hidden" size="sm">
      98 GB
    </DonutChart>
  );
}

/** Seis é o limite de cores fáceis de distinguir. Uma parte muito pequena aparece como um ponto. */
export function SixParts() {
  return (
    <DonutChart
      label="Gastos por categoria"
      data={[
        { label: 'Moradia', value: 1800, valueText: 'R$ 1.800' },
        { label: 'Mercado', value: 950, valueText: 'R$ 950' },
        { label: 'Transporte', value: 620, valueText: 'R$ 620' },
        { label: 'Lazer', value: 480, valueText: 'R$ 480' },
        { label: 'Saúde', value: 340, valueText: 'R$ 340' },
        { label: 'Assinaturas', value: 20, valueText: 'R$ 20' },
      ]}
    >
      R$ 4.210
    </DonutChart>
  );
}

/** Quando não usar: para comparar partes parecidas. Aqui, só os números dizem qual é a maior. Prefira `BarChart`. */
export function WhenNotToUse() {
  return (
    <DonutChart
      label="Votos por opção"
      data={[
        { label: 'Praia', value: 34, valueText: '34' },
        { label: 'Serra', value: 32, valueText: '32' },
        { label: 'Campo', value: 33, valueText: '33' },
      ]}
    />
  );
}
