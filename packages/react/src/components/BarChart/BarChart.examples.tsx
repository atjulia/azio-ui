import { Card, CardHeader, CardTitle } from '../Card/Card.js';
import { BarChart } from './BarChart.js';

const week = [
  { label: 'Seg', value: 7.5, valueText: '7h30' },
  { label: 'Ter', value: 6, valueText: '6h' },
  { label: 'Qua', value: 8.25, valueText: '8h15' },
  { label: 'Qui', value: 7, valueText: '7h' },
  { label: 'Sex', value: 4.5, valueText: '4h30' },
  { label: 'Sáb', value: 3.5, valueText: '3h30' },
  { label: 'Dom', value: 9, valueText: '9h' },
];

/** O fundo de cada barra vai até o `max`, que pode ser uma meta. Sem ele, até o maior valor. */
export function Default() {
  return <BarChart label="Horas de sono por dia" data={week} max={10} />;
}

/** Dentro de um `Card`, com a cor do assunto. Uma cor só: as barras medem a mesma coisa. */
export function InCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sono</CardTitle>
      </CardHeader>
      <BarChart label="Horas de sono por dia" data={week} max={10} color="teal" />
    </Card>
  );
}

/**
 * Com `hideValues`, o valor aparece ao passar o mouse. O leitor de tela lê sempre, mas o teclado não chega a ele: diga
 * em um texto o que importa.
 */
export function HiddenValues() {
  return <BarChart label="Horas de sono por dia" data={week} max={10} hideValues color="purple" />;
}

/**
 * Com mais de 12 barras, só alguns nomes aparecem. Quando a barra é estreita demais para o valor, ele também passa a
 * aparecer só com o mouse, junto com o nome.
 */
export function Many() {
  return (
    <BarChart
      label="Pedidos por dia em janeiro"
      data={Array.from({ length: 31 }, (_, day) => {
        const value = 20 + ((day * 37) % 50);
        return { label: `${day + 1}`, value, valueText: `${value}` };
      })}
    />
  );
}

/** Prefira nomes curtos. O que não cabe é cortado, e aparece inteiro com o mouse, junto com o valor. */
export function LongNames() {
  return (
    <BarChart
      label="Gastos por mês"
      data={[
        'Janeiro',
        'Fevereiro',
        'Março',
        'Abril',
        'Maio',
        'Junho',
        'Julho',
        'Agosto',
        'Setembro',
        'Outubro',
        'Novembro',
        'Dezembro',
      ].map((label, month) => {
        const value = 900 + ((month * 470) % 1100);
        return { label, value, valueText: `R$ ${value.toLocaleString('pt-BR')},00` };
      })}
    />
  );
}

/** Um valor acima do `max` aumenta o topo do gráfico, para as barras continuarem comparáveis. */
export function AboveMax() {
  return <BarChart label="Horas de sono por dia" data={week} max={8} />;
}

/** Um valor pequeno ainda aparece; zero fica vazio. */
export function SmallValues() {
  return (
    <BarChart
      label="Vendas por loja"
      data={[
        { label: 'Centro', value: 1200, valueText: '1.200' },
        { label: 'Praia', value: 640, valueText: '640' },
        { label: 'Norte', value: 3, valueText: '3' },
        { label: 'Sul', value: 0, valueText: '0' },
      ]}
    />
  );
}

/** A altura vem do `style`. */
export function Height() {
  return (
    <BarChart label="Horas de sono por dia" data={week} max={10} style={{ blockSize: '8rem' }} />
  );
}
