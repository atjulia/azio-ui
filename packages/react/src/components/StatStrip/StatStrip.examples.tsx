import { Calendar, CircleCheck, Clock, Wallet } from 'lucide-react';
import { Stat, StatStrip } from './StatStrip.js';

/** Com pouca largura, vira uma grade de 2 por 2. */
export function Default() {
  return (
    <StatStrip>
      <Stat icon={<CircleCheck size={16} />} label="Concluídas" description="4 nesta semana">
        9 de 16
      </Stat>
      <Stat icon={<Calendar size={16} />} label="Entrega" description="Faltam 18 dias">
        12 mar
      </Stat>
      <Stat icon={<Clock size={16} />} label="Tempo" description="Média por tarefa">
        2h 40
      </Stat>
      <Stat icon={<Wallet size={16} />} label="Gasto" description="62% do previsto">
        R$ 3.100
      </Stat>
    </StatStrip>
  );
}

export function Three() {
  return (
    <StatStrip>
      <Stat label="Projetos">3</Stat>
      <Stat label="Tarefas">27</Stat>
      <Stat label="Atrasadas">2</Stat>
    </StatStrip>
  );
}

/** Quando não usar: para mais de quatro números, ou para uma tendência, que pede um gráfico. */
export function WhenNotToUse() {
  return (
    <StatStrip>
      <Stat label="De dois">2</Stat>
      <Stat label="A quatro">4</Stat>
    </StatStrip>
  );
}
