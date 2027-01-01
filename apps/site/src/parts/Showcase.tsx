import {
  Alert,
  AlertTitle,
  Avatar,
  Badge,
  BarChart,
  Button,
  Calendar,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  CheckCircle,
  Combobox,
  DatePicker,
  DonutChart,
  Field,
  FieldDescription,
  FieldError,
  Input,
  Label,
  ListRowDescription,
  ListRowTitle,
  Menu,
  MenuItem,
  MenuList,
  MenuTrigger,
  ProgressBar,
  SortableList,
  SortableListRow,
  Switch,
} from '@azio-ui/react';
import type { DonutChartItem } from '@azio-ui/react';
import { Ellipsis, Plus } from 'lucide-react';
import { useState } from 'react';

const people = ['Ana', 'Bruno', 'Carla', 'Diego'].map((label) => ({
  value: label.toLowerCase(),
  label,
}));

const week = [
  ['Seg', 7],
  ['Ter', 5],
  ['Qua', 9],
  ['Qui', 6],
  ['Sex', 11],
  ['Sáb', 2],
  ['Dom', 3],
].map(([label, value]) => ({
  label: String(label),
  value: Number(value),
  valueText: String(value),
}));

const storage: DonutChartItem[] = [
  { label: 'Fotos', value: 48, valueText: '48 GB', color: 'teal' },
  { label: 'Vídeos', value: 26, valueText: '26 GB', color: 'orange' },
  { label: 'Outros', value: 12, valueText: '12 GB', color: 'pink' },
];

const initialTasks = [
  {
    id: '1',
    name: 'Definir a paleta',
    text: 'Identidade visual',
    isDone: true,
    badge: <Badge color="pink">Design</Badge>,
  },
  {
    id: '2',
    name: 'Revisar os textos',
    text: 'Página inicial',
    isDone: false,
    badge: <Badge variant="warning">Vence hoje</Badge>,
  },
  {
    id: '3',
    name: 'Publicar a nova versão',
    text: 'Aplicativo',
    isDone: false,
    badge: <Badge color="blue">Produto</Badge>,
  },
  { id: '4', name: 'Planejar o próximo ciclo', text: 'Equipe', isDone: false, badge: null },
];

function Tasks() {
  const [items, setItems] = useState(initialTasks);
  return (
    <SortableList
      aria-label="Tarefas"
      items={items}
      onChange={setItems}
      getItemLabel={(task) => task.name}
      labels={{
        move: (item) => `Mover ${item}`,
        moveUp: 'Mover para cima',
        moveDown: 'Mover para baixo',
        moveToTop: 'Mover para o início',
        moveToBottom: 'Mover para o fim',
        moved: ({ item, position, total }) => `${item}: ${position} de ${total}`,
      }}
      renderItem={(task) => (
        <SortableListRow
          start={<CheckCircle label={`Concluir ${task.name}`} defaultChecked={task.isDone} />}
          meta={task.badge}
        >
          <ListRowTitle>{task.name}</ListRowTitle>
          <ListRowDescription>{task.text}</ListRowDescription>
        </SortableListRow>
      )}
    />
  );
}

function NewProject() {
  const [isSaved, setIsSaved] = useState(false);
  return (
    <div>
      <Card>
        <CardHeader>
          <CardTitle>Novo projeto</CardTitle>
        </CardHeader>
        <CardDescription>Dá para mudar tudo isso depois.</CardDescription>
        <form
          className="showcase__form"
          onSubmit={(event) => {
            event.preventDefault();
            setIsSaved(true);
          }}
        >
          <Field required>
            <Label>Nome</Label>
            <Input name="name" defaultValue="Site novo" autoComplete="off" />
            <FieldError when="missing">Dê um nome ao projeto.</FieldError>
          </Field>
          <Field>
            <Label>Equipe</Label>
            <Combobox
              multiple
              name="team"
              options={people}
              defaultValue={['ana', 'bruno']}
              placeholder="Adicionar"
              emptyMessage="Ninguém encontrado."
              resultsMessage={(count) => (count === 1 ? '1 pessoa' : `${count} pessoas`)}
              removeLabel={(label) => `Remover ${label}`}
              chosenMessage={(count) => `${count} na equipe`}
            />
          </Field>
          <Field required>
            <Label>Data de entrega</Label>
            <DatePicker
              name="due"
              locale="pt-BR"
              openLabel="Escolher uma data"
              previousLabel="Mês anterior"
              nextLabel="Próximo mês"
              invalidMessage="Digite uma data válida."
              defaultValue="2027-03-12"
            />
            <FieldError when="missing">Escolha quando entregar.</FieldError>
          </Field>
          <Field orientation="horizontal">
            <Switch name="notify" defaultChecked />
            <Label>Avisar a equipe</Label>
          </Field>
          <div className="showcase__actions">
            <Button type="submit">Criar projeto</Button>
            <Button type="reset" variant="secondary" onClick={() => setIsSaved(false)}>
              Limpar
            </Button>
          </div>
        </form>
      </Card>
      <div role="status" className="showcase__status">
        {isSaved && (
          <Alert variant="success">
            <AlertTitle>Projeto criado</AlertTitle>A equipe já pode ver e comentar.
          </Alert>
        )}
      </div>
    </div>
  );
}

const notices = [
  { name: 'mentions', label: 'Menções', text: 'Quando alguém cita você', isOn: true },
  { name: 'due', label: 'Prazos', text: 'Um dia antes de vencer', isOn: true },
  { name: 'digest', label: 'Resumo semanal', text: 'Toda segunda, por e-mail', isOn: false },
];

function Notices() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Avisos</CardTitle>
      </CardHeader>
      <div className="showcase__form">
        {notices.map(({ name, label, text, isOn }) => (
          <Field key={name} orientation="horizontal">
            <Switch name={name} defaultChecked={isOn} />
            <Label>{label}</Label>
            <FieldDescription>{text}</FieldDescription>
          </Field>
        ))}
      </div>
    </Card>
  );
}

const team = [
  { name: 'Ana Souza', text: 'Design', color: 'pink' },
  { name: 'Bruno Lima', text: 'Engenharia', color: 'blue' },
  { name: 'Carla Dias', text: 'Produto', color: 'purple' },
] as const;

function Team() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Equipe</CardTitle>
        <Button size="sm" variant="secondary">
          <Plus /> Convidar
        </Button>
      </CardHeader>
      <ul className="showcase__team">
        {team.map(({ name, text, color }) => (
          <li key={name}>
            <Avatar name={name} color={color} aria-hidden="true" />
            <span>
              {name}
              <small>{text}</small>
            </span>
            <Menu>
              <MenuTrigger variant="ghost" size="sm" aria-label={`Ações para ${name}`}>
                <Ellipsis />
              </MenuTrigger>
              <MenuList align="end">
                <MenuItem>Enviar mensagem</MenuItem>
                <MenuItem>Mudar a função</MenuItem>
                <MenuItem variant="danger">Remover da equipe</MenuItem>
              </MenuList>
            </Menu>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** Real components, working together: what a screenshot would only promise. */
export function Showcase() {
  return (
    <div className="showcase">
      <div>
        <NewProject />
        <Card>
          <CardHeader>
            <CardTitle>Aplicativo</CardTitle>
            <Badge variant="success">No prazo</Badge>
          </CardHeader>
          <ProgressBar label="Progresso" value={8} max={12} valueText="8 de 12 tarefas" />
        </Card>
      </div>
      <div>
        <Tasks />
        <Card>
          <CardHeader>
            <CardTitle>Tarefas concluídas</CardTitle>
            <Badge>Esta semana</Badge>
          </CardHeader>
          <BarChart
            label="Tarefas concluídas por dia"
            data={week}
            max={12}
            style={{ blockSize: '11rem' }}
          />
        </Card>
      </div>
      <div>
        <Card className="showcase__calendar">
          <Calendar
            aria-label="Agenda"
            locale="pt-BR"
            defaultValue="2027-03-12"
            previousLabel="Mês anterior"
            nextLabel="Próximo mês"
          />
        </Card>
        <Team />
      </div>
      <div>
        <Notices />
        <Card>
          <CardHeader>
            <CardTitle>Armazenamento</CardTitle>
          </CardHeader>
          <DonutChart label="Uso do armazenamento" data={storage} max={128}>
            86 GB
          </DonutChart>
        </Card>
      </div>
    </div>
  );
}
