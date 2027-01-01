import { Folder, House, Inbox, UserPlus } from 'lucide-react';
import { Button } from '../Button/Button.js';
import { NavGroup, NavItem, NavSubmenu } from './NavItem.js';

const list = {
  inlineSize: '14rem',
  margin: 0,
  padding: 0,
  listStyle: 'none',
  fontSize: 'var(--azio-font-size-sm)',
};

export function Default() {
  return (
    <ul style={list}>
      <NavItem href="#mensagens" icon={<Inbox />}>
        Mensagens
      </NavItem>
    </ul>
  );
}

export function Current() {
  return (
    <ul style={list}>
      <NavItem href="#mensagens" icon={<House />} current>
        Início
      </NavItem>
    </ul>
  );
}

export function WithCount() {
  return (
    <ul style={list}>
      <NavItem href="#mensagens" icon={<Inbox />} count={3}>
        Mensagens
      </NavItem>
    </ul>
  );
}

/** Abre outros itens embaixo. Comece com `defaultOpen` quando a página atual estiver dentro. */
export function Submenu() {
  return (
    <ul style={list}>
      <NavSubmenu icon={<Folder />} label="Projetos" defaultOpen>
        <NavItem href="#site" current>
          Site novo
        </NavItem>
        <NavItem href="#aplicativo" count={2}>
          Aplicativo
        </NavItem>
      </NavSubmenu>
    </ul>
  );
}

export function Group() {
  return (
    <ul style={list}>
      <NavGroup label="Trabalho">
        <NavItem href="#inicio" icon={<House />}>
          Início
        </NavItem>
        <NavItem href="#mensagens" icon={<Inbox />}>
          Mensagens
        </NavItem>
      </NavGroup>
    </ul>
  );
}

/** Quando não usar: um item leva a uma página. Para fazer algo, use `Button`. */
export function WhenNotToUse() {
  return (
    <Button variant="secondary">
      <UserPlus />
      Convidar pessoa
    </Button>
  );
}
