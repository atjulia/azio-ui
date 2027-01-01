import {
  Calendar,
  ChartColumn,
  Compass,
  Folder,
  House,
  Inbox,
  LogOut,
  PanelLeft,
  Settings,
  UserRound,
} from 'lucide-react';
import { Avatar } from '../Avatar/Avatar.js';
import { IconTile } from '../IconTile/IconTile.js';
import { MenuItem, MenuSeparator } from '../Menu/Menu.js';
import { NavGroup, NavItem, NavSubmenu } from '../NavItem/NavItem.js';
import { Tab, TabList, TabPanel, Tabs } from '../Tabs/Tabs.js';
import {
  AppShell,
  AppShellBrand,
  AppShellFooter,
  AppShellHeader,
  AppShellMain,
  AppShellNav,
  AppShellSidebar,
  AppShellToggle,
  AppShellUser,
} from './AppShell.js';

/** Quem recolhe o menu espera encontrá-lo assim depois: guarde o valor de `onCollapsedChange`. */
export function Default() {
  return (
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
          <AppShellToggle label="Menu lateral" size="sm">
            <PanelLeft />
          </AppShellToggle>
        </AppShellHeader>
        <AppShellNav aria-label="Principal">
          <NavItem href="#inicio" icon={<House />}>
            Início
          </NavItem>
          <NavItem href="#mensagens" icon={<Inbox />} count={3}>
            Mensagens
          </NavItem>
          <NavGroup label="Trabalho">
            <NavSubmenu icon={<Folder />} label="Projetos" defaultOpen>
              <NavItem href="#site" current>
                Site novo
              </NavItem>
              <NavItem href="#aplicativo" count={2}>
                Aplicativo
              </NavItem>
              <NavItem href="#arquivados">Arquivados</NavItem>
            </NavSubmenu>
            <NavItem href="#agenda" icon={<Calendar />}>
              Agenda
            </NavItem>
            <NavSubmenu icon={<ChartColumn />} label="Relatórios">
              <NavItem href="#semana">Por semana</NavItem>
              <NavItem href="#pessoa">Por pessoa</NavItem>
            </NavSubmenu>
          </NavGroup>
        </AppShellNav>
        <AppShellFooter>
          <AppShellUser name="Ana Souza" description="ana@exemplo.com">
            <MenuItem>
              <UserRound />
              Perfil
            </MenuItem>
            <MenuItem>
              <Settings />
              Ajustes
            </MenuItem>
            <MenuSeparator />
            <MenuItem>
              <LogOut />
              Sair
            </MenuItem>
          </AppShellUser>
        </AppShellFooter>
      </AppShellSidebar>
      <AppShellMain>
        <h1 style={{ margin: 0, fontSize: 'var(--azio-font-size-2xl)' }}>Site novo</h1>
        <p style={{ color: 'var(--azio-color-text-subtle)' }}>
          Diminua a janela para ver o menu virar uma barra embaixo.
        </p>
      </AppShellMain>
    </AppShell>
  );
}

/**
 * Só os ícones. O nome de cada item aparece ao passar o mouse e no foco do teclado, e os itens que têm
 * outros dentro abrem um painel ao lado.
 */
export function Collapsed() {
  return (
    <AppShell skipLinkLabel="Pular para o conteúdo" defaultCollapsed>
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
          <AppShellToggle label="Menu lateral" size="sm">
            <PanelLeft />
          </AppShellToggle>
        </AppShellHeader>
        <AppShellNav aria-label="Principal">
          <NavItem href="#inicio" icon={<House />}>
            Início
          </NavItem>
          <NavItem href="#mensagens" icon={<Inbox />} count={3}>
            Mensagens
          </NavItem>
          <NavGroup label="Trabalho">
            <NavSubmenu icon={<Folder />} label="Projetos" defaultOpen>
              <NavItem href="#site" current>
                Site novo
              </NavItem>
              <NavItem href="#aplicativo" count={2}>
                Aplicativo
              </NavItem>
              <NavItem href="#arquivados">Arquivados</NavItem>
            </NavSubmenu>
            <NavItem href="#agenda" icon={<Calendar />}>
              Agenda
            </NavItem>
            <NavSubmenu icon={<ChartColumn />} label="Relatórios">
              <NavItem href="#semana">Por semana</NavItem>
              <NavItem href="#pessoa">Por pessoa</NavItem>
            </NavSubmenu>
          </NavGroup>
        </AppShellNav>
        <AppShellFooter>
          <AppShellUser name="Ana Souza" description="ana@exemplo.com">
            <MenuItem>
              <UserRound />
              Perfil
            </MenuItem>
            <MenuItem>
              <Settings />
              Ajustes
            </MenuItem>
            <MenuSeparator />
            <MenuItem>
              <LogOut />
              Sair
            </MenuItem>
          </AppShellUser>
        </AppShellFooter>
      </AppShellSidebar>
      <AppShellMain>
        <h1 style={{ margin: 0, fontSize: 'var(--azio-font-size-2xl)' }}>Site novo</h1>
        <p style={{ color: 'var(--azio-color-text-subtle)' }}>
          Diminua a janela para ver o menu virar uma barra embaixo.
        </p>
      </AppShellMain>
    </AppShell>
  );
}

/**
 * O campo da pessoa aceita outra imagem, outro texto e as ações que quiser. Sem ações, só mostra quem
 * entrou. `--azio-app-shell-sidebar-width` muda a largura do menu.
 */
export function CustomUserAndWidth() {
  return (
    <AppShell
      skipLinkLabel="Pular para o conteúdo"
      style={{ '--azio-app-shell-sidebar-width': '19rem' } as React.CSSProperties}
    >
      <AppShellSidebar>
        <AppShellHeader>
          <AppShellBrand logo={<Avatar aria-hidden name="Padaria Sol" color="orange" />}>
            Padaria Sol
          </AppShellBrand>
        </AppShellHeader>
        <AppShellNav aria-label="Principal">
          <NavItem href="#inicio" icon={<House />} current>
            Início
          </NavItem>
          <NavItem href="#agenda" icon={<Calendar />}>
            Agenda
          </NavItem>
        </AppShellNav>
        <AppShellFooter>
          <AppShellUser
            name="Bruno Lima"
            description="Administração"
            avatar={<Avatar aria-hidden name="Bruno Lima" color="teal" size="lg" />}
          />
        </AppShellFooter>
      </AppShellSidebar>
      <AppShellMain>
        <h1 style={{ margin: 0, fontSize: 'var(--azio-font-size-2xl)' }}>Início</h1>
      </AppShellMain>
    </AppShell>
  );
}

/** Quando não usar: para trocar de seção dentro de uma página, use `Tabs`. */
export function WhenNotToUse() {
  return (
    <Tabs defaultValue="geral">
      <TabList aria-label="Seções do projeto">
        <Tab value="geral">Geral</Tab>
        <Tab value="equipe">Equipe</Tab>
      </TabList>
      <TabPanel value="geral">Nome, prazo e descrição.</TabPanel>
      <TabPanel value="equipe">Quem participa.</TabPanel>
    </Tabs>
  );
}
