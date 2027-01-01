/**
 * How each component looks in the list. Most show their first example; here are the ones that would show
 * only a button, or something too large or too small.
 */
import {
  AppShell,
  AppShellBrand,
  AppShellHeader,
  AppShellMain,
  AppShellNav,
  AppShellSidebar,
  Avatar,
  Badge,
  Button,
  CheckCircle,
  CommandPalette,
  Drawer,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  Field,
  FilterChip,
  IconButton,
  IconTile,
  Input,
  Kbd,
  Label,
  Menu,
  MenuItem,
  MenuList,
  MenuSeparator,
  MenuTrigger,
  NavItem,
  Pagination,
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
  ProgressRings,
  Skeleton,
  Spinner,
  StepProgress,
  Switch,
  Textarea,
  Tooltip,
} from '@azio-ui/react';
import {
  Calendar,
  CircleCheck,
  Compass,
  Copy,
  Folder,
  Heart,
  House,
  Inbox,
  Megaphone,
  Pencil,
  Rocket,
  Settings,
  Share2,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import type { CSSProperties, ComponentType } from 'react';

interface Picture {
  /** Instead of the first example. */
  Component?: ComponentType;
  /** Before the zoom. Without it, as wide as its content. */
  width?: string;
  zoom?: number;
  /** Starts at the top and is cut at the bottom, for what is tall. */
  fromTop?: boolean;
  /** Touches the edges. */
  full?: boolean;
  /** Shows what opens after a click, and not only the button. */
  isOpen?: boolean;
}

const nothing = () => undefined;

export const pictures: Readonly<Record<string, Picture>> = {
  // Actions
  Button: {
    Component: () => (
      <div className="row">
        <Button>Salvar</Button>
        <Button variant="secondary">Cancelar</Button>
      </div>
    ),
  },
  CommandPalette: {
    isOpen: true,
    zoom: 0.72,
    width: '22rem',
    fromTop: true,
    Component: () => (
      <CommandPalette
        open
        onOpenChange={nothing}
        label="Buscar"
        placeholder="Buscar páginas e ações"
        emptyMessage="Nada encontrado."
        resultsMessage={String}
        groups={[
          {
            id: 'pages',
            label: 'Páginas',
            items: [
              { id: 'home', label: 'Início', icon: <House />, onSelect: nothing },
              { id: 'projects', label: 'Projetos', icon: <Folder />, onSelect: nothing },
              { id: 'calendar', label: 'Agenda', icon: <Calendar />, onSelect: nothing },
              { id: 'settings', label: 'Configurações', icon: <Settings />, onSelect: nothing },
            ],
          },
        ]}
      />
    ),
  },
  IconButton: {
    Component: () => (
      <div className="row">
        <IconButton label="Editar" variant="primary">
          <Pencil />
        </IconButton>
        <IconButton label="Copiar" variant="secondary">
          <Copy />
        </IconButton>
        <IconButton label="Favoritar">
          <Heart />
        </IconButton>
        <IconButton label="Excluir" variant="danger">
          <Trash2 />
        </IconButton>
      </div>
    ),
  },
  Kbd: {
    zoom: 1.5,
    Component: () => (
      <div className="row">
        <Kbd>⌘</Kbd>
        <Kbd>Shift</Kbd>
        <Kbd>K</Kbd>
      </div>
    ),
  },
  Menu: {
    isOpen: true,
    zoom: 0.85,
    Component: () => (
      <Menu>
        <MenuTrigger>Ações</MenuTrigger>
        <MenuList>
          <MenuItem>
            <Pencil /> Renomear
          </MenuItem>
          <MenuItem>
            <Copy /> Duplicar
          </MenuItem>
          <MenuSeparator />
          <MenuItem variant="danger">
            <Trash2 /> Excluir
          </MenuItem>
        </MenuList>
      </Menu>
    ),
  },

  // Forms
  Calendar: { zoom: 0.58 },
  CheckCircle: {
    Component: () => (
      <div className="picture-list">
        <div className="picture-line">
          <CheckCircle label="Definir a paleta" defaultChecked /> Definir a paleta
        </div>
        <div className="picture-line">
          <CheckCircle label="Revisar os textos" defaultChecked /> Revisar os textos
        </div>
        <div className="picture-line">
          <CheckCircle label="Publicar o site" /> Publicar o site
        </div>
      </div>
    ),
  },
  Fieldset: { zoom: 0.85 },
  FilterChip: {
    width: '15rem',
    Component: () => (
      <div className="row">
        <FilterChip defaultPressed count={4}>
          Atrasadas
        </FilterChip>
        <FilterChip count={12}>Minhas</FilterChip>
        <FilterChip>Com anexo</FilterChip>
        <FilterChip defaultPressed>Sem prazo</FilterChip>
      </div>
    ),
  },
  Label: {
    width: '14rem',
    Component: () => (
      <Field required>
        <Label>Nome completo</Label>
        <Input defaultValue="Ana Souza" />
      </Field>
    ),
  },
  RadioGroup: { zoom: 0.85 },
  Textarea: {
    width: '15rem',
    Component: () => (
      <Field>
        <Label>Mensagem</Label>
        <Textarea defaultValue="O novo site ficou ótimo. Podemos publicar na segunda?" />
      </Field>
    ),
  },

  // Structure
  Accordion: { zoom: 0.72, width: '22rem', fromTop: true },
  AppShell: {
    zoom: 0.5,
    full: true,
    Component: () => (
      <AppShell skipLinkLabel="Pular para o conteúdo">
        <AppShellSidebar>
          <AppShellHeader>
            <AppShellBrand
              logo={
                <IconTile size="sm" color="blue">
                  <Compass />
                </IconTile>
              }
              description="Plano gratuito"
            >
              Rota
            </AppShellBrand>
          </AppShellHeader>
          <AppShellNav aria-label="Principal">
            <NavItem href="#inicio" icon={<House />} current>
              Início
            </NavItem>
            <NavItem href="#mensagens" icon={<Inbox />} count={3}>
              Mensagens
            </NavItem>
            <NavItem href="#agenda" icon={<Calendar />}>
              Agenda
            </NavItem>
            <NavItem href="#projetos" icon={<Folder />}>
              Projetos
            </NavItem>
          </AppShellNav>
        </AppShellSidebar>
        <AppShellMain>
          <div className="picture-list">
            <Skeleton style={{ inlineSize: '45%', blockSize: '1.5rem' }} />
            <Skeleton shape="block" style={{ blockSize: '7rem' }} />
            <Skeleton />
            <Skeleton style={{ inlineSize: '70%' }} />
          </div>
        </AppShellMain>
      </AppShell>
    ),
  },
  Card: { width: '16rem' },
  Carousel: { zoom: 0.72, width: '25rem' },
  NavItem: {
    width: '13rem',
    Component: () => (
      <ul className="picture-nav">
        <NavItem href="#inicio" icon={<House />} current>
          Início
        </NavItem>
        <NavItem href="#mensagens" icon={<Inbox />} count={3}>
          Mensagens
        </NavItem>
        <NavItem href="#projetos" icon={<Folder />}>
          Projetos
        </NavItem>
      </ul>
    ),
  },
  Tabs: { zoom: 0.8, width: '20rem' },

  // Layers
  ConfirmDialog: { zoom: 0.72, width: '20rem', isOpen: true },
  Dialog: { zoom: 0.78, width: '20rem', isOpen: true },
  Drawer: {
    isOpen: true,
    zoom: 0.62,
    full: true,
    Component: () => (
      <div className="picture-drawer">
        <div className="picture-list">
          <Skeleton style={{ inlineSize: '40%', blockSize: '1.5rem' }} />
          <Skeleton />
          <Skeleton style={{ inlineSize: '70%' }} />
          <Skeleton shape="block" style={{ blockSize: '8rem' }} />
        </div>
        <Drawer open onClose={nothing}>
          <DrawerHeader>
            <DrawerTitle>Editar projeto</DrawerTitle>
          </DrawerHeader>
          <DrawerBody>
            <Field>
              <Label>Nome</Label>
              <Input defaultValue="Site novo" />
            </Field>
          </DrawerBody>
          <DrawerFooter>
            <Button variant="secondary">Cancelar</Button>
            <Button>Salvar</Button>
          </DrawerFooter>
        </Drawer>
      </div>
    ),
  },
  Popover: {
    isOpen: true,
    zoom: 0.85,
    Component: () => (
      <Popover>
        <PopoverTrigger>
          <SlidersHorizontal /> Exibir
        </PopoverTrigger>
        <PopoverContent size="sm">
          <div className="picture-list">
            <PopoverTitle>O que aparece na lista</PopoverTitle>
            <Field orientation="horizontal">
              <Switch defaultChecked />
              <Label>Prazos</Label>
            </Field>
            <Field orientation="horizontal">
              <Switch />
              <Label>Concluídas</Label>
            </Field>
          </div>
        </PopoverContent>
      </Popover>
    ),
  },
  Tooltip: {
    isOpen: true,
    Component: () => (
      <div className="picture-tooltip">
        <Tooltip content="Quem tem o link pode ver">
          <Button variant="secondary">
            <Share2 /> Compartilhar
          </Button>
        </Tooltip>
      </div>
    ),
  },

  // Data
  Avatar: {
    zoom: 1.15,
    Component: () => (
      <div className="row">
        <Avatar name="Ana Souza" color="pink" />
        <Avatar name="Bruno Lima" color="blue" />
        <Avatar name="Carla Dias" color="purple" />
        <Avatar name="Diego Reis" color="teal" />
      </div>
    ),
  },
  Badge: {
    width: '14rem',
    Component: () => (
      <div className="row">
        <Badge variant="success">Ativo</Badge>
        <Badge variant="warning">Vence hoje</Badge>
        <Badge variant="danger">Atrasado</Badge>
        <Badge>Rascunho</Badge>
        <Badge color="blue">Produto</Badge>
        <Badge color="pink">Design</Badge>
      </div>
    ),
  },
  BarChart: { zoom: 0.68, width: '22rem' },
  DonutChart: { zoom: 0.48, width: '16rem' },
  IconTile: {
    Component: () => (
      <div className="row">
        <IconTile color="blue">
          <Rocket />
        </IconTile>
        <IconTile color="orange">
          <Megaphone />
        </IconTile>
        <IconTile color="green">
          <Calendar />
        </IconTile>
        <IconTile color="purple">
          <Heart />
        </IconTile>
      </div>
    ),
  },
  Kanban: { zoom: 0.62, width: '34rem', fromTop: true },
  List: { zoom: 0.72, width: '24rem', fromTop: true },
  Pagination: {
    zoom: 0.72,
    width: '22.5rem',
    Component: () => (
      <Pagination
        label="Páginas"
        page={2}
        pageCount={4}
        previousLabel="Anterior"
        nextLabel="Próxima"
        getPageLabel={(page) => `Página ${page}`}
        onPageChange={nothing}
      />
    ),
  },
  ProgressRing: { zoom: 1.3 },
  ProgressRings: {
    zoom: 0.68,
    width: '15rem',
    Component: () => (
      <ProgressRings
        label="Atividade de hoje"
        legend="hidden"
        data={[
          { label: 'Movimento', value: 360, max: 600, valueText: '360 kcal', color: 'pink' },
          { label: 'Exercício', value: 13, max: 30, valueText: '13 min', color: 'green' },
          { label: 'Corrida', value: 3.6, max: 5, valueText: '3,6 km', color: 'blue' },
        ]}
      />
    ),
  },
  SortableList: { zoom: 0.72, width: '24rem', fromTop: true },
  SortableListGroup: { zoom: 0.72, width: '24rem', fromTop: true },
  StatStrip: { zoom: 0.72, width: '23rem' },
  StepProgress: {
    zoom: 1.2,
    width: '14rem',
    Component: () => (
      <StepProgress
        label="6 de 14 tarefas"
        steps={[
          { total: 3, done: 3 },
          { total: 5, done: 2, active: true },
          { total: 4, done: 1 },
          { total: 2, done: 0 },
        ]}
      />
    ),
  },
  Table: { zoom: 0.68, width: '32rem', fromTop: true },

  // Notices and states
  EmptyState: { zoom: 0.68 },
  Skeleton: {
    width: '14rem',
    Component: () => (
      <div className="picture-list">
        {['60%', '80%', '45%'].map((width) => (
          <div key={width} className="picture-line">
            <Skeleton shape="circle" style={{ inlineSize: '2rem' }} />
            <div>
              <Skeleton style={{ inlineSize: width }} />
              <Skeleton style={{ inlineSize: '30%' }} />
            </div>
          </div>
        ))}
      </div>
    ),
  },
  Spinner: { zoom: 1.75, Component: () => <Spinner label="Carregando" /> },
  Toast: { zoom: 0.85, width: '18rem', Component: Toasts },
};

/** The Toaster only has something to show after `toast()`: these are its pieces. */
function Toasts() {
  return (
    <div className="azio-toaster" data-position="bottom-end">
      <ul className="azio-toaster__list">
        <li
          className="azio-raised azio-toast"
          data-variant="success"
          data-front
          style={{ '--_depth': 0 } as CSSProperties}
        >
          <CircleCheck className="azio-toast__icon" />
          <p className="azio-toast__message">Projeto criado.</p>
          <Button variant="secondary" size="sm">
            Abrir
          </Button>
          <Button variant="ghost" size="sm" aria-label="Fechar" className="azio-toast__close">
            <X />
          </Button>
        </li>
        {[1, 2].map((depth) => (
          <li
            key={depth}
            className="azio-raised azio-toast"
            style={{ '--_depth': depth } as CSSProperties}
          />
        ))}
      </ul>
    </div>
  );
}
