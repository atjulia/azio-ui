import {
  Alert,
  AlertTitle,
  Badge,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogClose,
  DialogDescription,
  DialogTitle,
  Field,
  FieldDescription,
  FieldError,
  Fieldset,
  Input,
  Label,
  Legend,
  Menu,
  MenuItem,
  MenuList,
  MenuSeparator,
  MenuTrigger,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Textarea,
  toast,
  Toaster,
  Tooltip,
} from '@azio-ui/react';
import type { BadgeProps } from '@azio-ui/react';
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { flushSync } from 'react-dom';
import './Team.css';

const ROLES = { admin: 'Administração', editor: 'Edição', viewer: 'Leitura' };
type Role = keyof typeof ROLES;

const STATUS: Record<'active' | 'invited' | 'expired', { label: string } & BadgeProps> = {
  active: { label: 'Com acesso', variant: 'success' },
  invited: { label: 'Convite enviado', variant: 'neutral' },
  expired: { label: 'Convite vencido', variant: 'warning' },
};

interface Person {
  email: string;
  name?: string;
  role: Role;
  status: keyof typeof STATUS;
  you?: boolean;
}

const PEOPLE: Person[] = [
  { name: 'Ana Souza', email: 'ana@exemplo.com', role: 'admin', status: 'active', you: true },
  { name: 'Bruno Lima', email: 'bruno@exemplo.com', role: 'editor', status: 'active' },
  { name: 'Célia Ramos', email: 'celia@exemplo.com', role: 'viewer', status: 'active' },
  { email: 'davi@exemplo.com', role: 'editor', status: 'expired' },
];

const nameOf = ({ name, email }: Person) => name ?? email;

/** No lugar da chamada ao servidor. */
const save = () => new Promise((resolve) => setTimeout(resolve, 1000));

/** Uma página inteira com os componentes do Azio: lista, convite, remoção e preferências. */
export function Team() {
  const [people, setPeople] = useState(PEOPLE);
  const [inviting, setInviting] = useState({ open: false, count: 0 });

  return (
    <main className="team">
      <header className="team-header">
        <div>
          <h1>Equipe</h1>
          <p className="team-subtle">Quem acessa esta conta e o que pode fazer.</p>
        </div>
        <Button onClick={() => setInviting(({ count }) => ({ open: true, count: count + 1 }))}>
          Convidar pessoa
        </Button>
      </header>

      <Tabs defaultValue="people">
        <TabList aria-label="Equipe">
          <Tab value="people">Pessoas</Tab>
          <Tab value="preferences">Preferências</Tab>
        </TabList>
        <TabPanel value="people" tabIndex={-1}>
          <People people={people} onChange={setPeople} />
        </TabPanel>
        <TabPanel value="preferences" tabIndex={-1}>
          <Preferences />
        </TabPanel>
      </Tabs>

      {/* `key`: cada convite começa em branco, sem apagar o anterior durante a animação de saída. */}
      <InviteDialog
        key={inviting.count}
        open={inviting.open}
        onClose={() => setInviting(({ count }) => ({ open: false, count }))}
        people={people}
        onInvite={(person) => setPeople((current) => [...current, person])}
      />
      <Toaster label="Notificações" closeLabel="Fechar" />
    </main>
  );
}

interface PeopleProps {
  people: Person[];
  onChange: (update: (people: Person[]) => Person[]) => void;
}

function People({ people, onChange }: PeopleProps) {
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('');
  const [removing, setRemoving] = useState<{ open: boolean; person?: Person }>({ open: false });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const search = query.trim().toLowerCase();
  const visible = people.filter(
    (person) =>
      (!role || person.role === role) &&
      `${person.name ?? ''} ${person.email}`.toLowerCase().includes(search),
  );
  const expired = people.filter(({ status }) => status === 'expired').length;

  const patch = (email: string, changes: Partial<Person>) =>
    onChange((current) =>
      current.map((person) => (person.email === email ? { ...person, ...changes } : person)),
    );

  const remove = (person: Person) => {
    const index = people.indexOf(person);
    // O botão que abriu o diálogo sai da página junto com a pessoa: o foco precisa de outro lugar.
    flushSync(() => {
      onChange((current) => current.filter(({ email }) => email !== person.email));
      setRemoving({ open: false, person });
    });
    headingRef.current?.focus();
    toast(`${nameOf(person)} perdeu o acesso.`, {
      action: {
        label: 'Desfazer',
        onClick: () => onChange((current) => current.toSpliced(index, 0, person)),
      },
    });
  };

  return (
    <div className="team-panel">
      {expired > 0 && (
        <Alert variant="warning">
          <AlertTitle>
            {expired === 1 ? 'Um convite venceu' : `${expired} convites venceram`}
          </AlertTitle>
          Convites valem por 7 dias. Para enviar outro, abra as ações da pessoa.
        </Alert>
      )}

      <div className="team-filters">
        <Field>
          <Label>Buscar</Label>
          <Input
            ref={searchRef}
            type="search"
            placeholder="Nome ou e-mail"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </Field>
        <Field>
          <Label>Permissão</Label>
          <Select value={role} onChange={(event) => setRole(event.target.value)}>
            <option value="">Todas</option>
            <RoleOptions />
          </Select>
        </Field>
      </div>

      <div className="team-heading">
        <h2 ref={headingRef} tabIndex={-1}>
          Pessoas
        </h2>
        {/* Sempre na página: o leitor de tela anuncia o total quando o filtro muda. */}
        <p role="status" className="team-subtle">
          {visible.length === 1 ? '1 pessoa' : `${visible.length} pessoas`}
        </p>
      </div>

      {visible.length === 0 ? (
        <div className="team-empty">
          <p>Ninguém corresponde à busca.</p>
          <Button
            variant="secondary"
            onClick={() => {
              setQuery('');
              setRole('');
              // Este botão some com o filtro.
              searchRef.current?.focus();
            }}
          >
            Limpar filtros
          </Button>
        </div>
      ) : (
        <ul className="team-list">
          {visible.map((person) => (
            <li key={person.email}>
              <div className="team-person">
                <strong>{nameOf(person)}</strong>
                {person.you && ' (você)'}
                <p className="team-subtle">
                  {person.name && `${person.email} · `}
                  {ROLES[person.role]}
                </p>
              </div>
              <Badge variant={STATUS[person.status].variant}>{STATUS[person.status].label}</Badge>
              <PersonMenu
                person={person}
                onRoleChange={(next) => {
                  patch(person.email, { role: next });
                  toast(`Permissão de ${nameOf(person)}: ${ROLES[next]}.`, { variant: 'success' });
                }}
                onResend={() => {
                  patch(person.email, { status: 'invited' });
                  toast(`Convite reenviado para ${person.email}.`, { variant: 'success' });
                }}
                onRemove={() => setRemoving({ open: true, person })}
              />
            </li>
          ))}
        </ul>
      )}

      <Dialog
        role="alertdialog"
        size="sm"
        open={removing.open}
        onClose={() => setRemoving(({ person }) => ({ open: false, person }))}
      >
        <DialogTitle>Remover {removing.person && nameOf(removing.person)}?</DialogTitle>
        <DialogDescription>
          A pessoa perde o acesso agora. O que ela criou continua na conta.
        </DialogDescription>
        <DialogActions>
          <DialogClose>Cancelar</DialogClose>
          <Button variant="danger" onClick={() => removing.person && remove(removing.person)}>
            Remover
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

const RoleOptions = () =>
  Object.entries(ROLES).map(([value, label]) => (
    <option key={value} value={value}>
      {label}
    </option>
  ));

interface PersonMenuProps {
  person: Person;
  onRoleChange: (role: Role) => void;
  onResend: () => void;
  onRemove: () => void;
}

function PersonMenu({ person, onRoleChange, onResend, onRemove }: PersonMenuProps) {
  const label = `Ações de ${nameOf(person)}`;

  return (
    <Menu>
      <Tooltip content={label} type="label">
        <MenuTrigger variant="ghost" size="sm">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <circle cx="3" cy="8" r="1.5" />
            <circle cx="8" cy="8" r="1.5" />
            <circle cx="13" cy="8" r="1.5" />
          </svg>
        </MenuTrigger>
      </Tooltip>
      <MenuList aria-label={label} align="end">
        {person.status !== 'active' && <MenuItem onClick={onResend}>Reenviar convite</MenuItem>}
        {(Object.keys(ROLES) as Role[])
          .filter((role) => role !== person.role)
          .map((role) => (
            <MenuItem key={role} disabled={person.you} onClick={() => onRoleChange(role)}>
              Mudar para {ROLES[role]}
            </MenuItem>
          ))}
        <MenuSeparator />
        <MenuItem variant="danger" disabled={person.you} onClick={onRemove}>
          Remover…
        </MenuItem>
      </MenuList>
    </Menu>
  );
}

interface InviteDialogProps {
  open: boolean;
  onClose: () => void;
  people: Person[];
  onInvite: (person: Person) => void;
}

function InviteDialog({ open, onClose, people, onInvite }: InviteDialogProps) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);

  const address = email.trim().toLowerCase();
  let error = '';
  if (!/^\S+@\S+\.\S+$/.test(address)) error = 'Informe um e-mail válido, como nome@exemplo.com.';
  else if (people.some((person) => person.email === address))
    error = 'Esta pessoa já está na equipe.';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const role = new FormData(event.currentTarget).get('role') as Role;
    setSubmitted(true);
    if (error) {
      emailRef.current?.focus();
      return;
    }
    setSending(true);
    await save();
    onInvite({ email: address, role, status: 'invited' });
    onClose();
    toast(`Convite enviado para ${address}.`, { variant: 'success' });
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Convidar pessoa</DialogTitle>
      <DialogDescription>Ela recebe um link de acesso por e-mail.</DialogDescription>
      <form noValidate className="team-dialog-form" onSubmit={(event) => void handleSubmit(event)}>
        <Field invalid={submitted && !sending && !!error} required>
          <Label>E-mail</Label>
          <Input
            ref={emailRef}
            type="email"
            autoComplete="off"
            value={email}
            readOnly={sending}
            onChange={(event) => setEmail(event.target.value)}
          />
          <FieldError>{error}</FieldError>
        </Field>
        <Field>
          <Label>Permissão</Label>
          <Select name="role" defaultValue="viewer">
            <RoleOptions />
          </Select>
          <FieldDescription>Você pode mudar depois.</FieldDescription>
        </Field>
        <Field orientation="horizontal">
          <Checkbox name="copy" />
          <Label>Enviar uma cópia para mim</Label>
        </Field>
        <DialogActions>
          <DialogClose>Cancelar</DialogClose>
          <Button type="submit" loading={sending}>
            Enviar convite
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

function Preferences() {
  const [name, setName] = useState('Estúdio Aurora');
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const invalid = !name.trim();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (invalid) {
      nameRef.current?.focus();
      return;
    }
    setSaving(true);
    await save();
    setSaving(false);
    toast('Preferências salvas.', { variant: 'success' });
  };

  return (
    <form noValidate className="team-form" onSubmit={(event) => void handleSubmit(event)}>
      <Field invalid={submitted && invalid} required>
        <Label>Nome da equipe</Label>
        <Input ref={nameRef} value={name} onChange={(event) => setName(event.target.value)} />
        <FieldError>Informe o nome da equipe.</FieldError>
      </Field>
      <Field>
        <Label>Mensagem do convite</Label>
        <Textarea />
        <FieldDescription>Opcional. Vai no e-mail, antes do link.</FieldDescription>
      </Field>
      <RadioGroup defaultValue="admin">
        <Legend>Quem pode convidar</Legend>
        <Field orientation="horizontal">
          <Radio value="admin" />
          <Label>Só quem tem permissão de administração</Label>
        </Field>
        <Field orientation="horizontal">
          <Radio value="all" />
          <Label>Qualquer pessoa da equipe</Label>
        </Field>
      </RadioGroup>
      <Fieldset>
        <Legend>Avisos por e-mail</Legend>
        <Field orientation="horizontal">
          <Switch defaultChecked />
          <Label>Quando alguém aceita um convite</Label>
        </Field>
        <Field orientation="horizontal">
          <Switch />
          <Label>Quando um convite vence</Label>
        </Field>
      </Fieldset>
      <Button type="submit" loading={saving}>
        Salvar preferências
      </Button>
    </form>
  );
}
