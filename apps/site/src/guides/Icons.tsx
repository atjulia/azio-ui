import { Button, IconButton, Menu, MenuItem, MenuList, MenuTrigger, Tooltip } from '@azio-ui/react';
import { Archive, Download, Link, Plus, Settings } from 'lucide-react';

export function WithText() {
  return (
    <div className="row">
      <Button>
        <Plus /> Novo projeto
      </Button>
      <Button variant="secondary">
        <Download /> Exportar
      </Button>
      <Menu>
        <MenuTrigger>Mais ações</MenuTrigger>
        <MenuList>
          <MenuItem>
            <Link /> Copiar link
          </MenuItem>
          <MenuItem>
            <Archive /> Arquivar
          </MenuItem>
        </MenuList>
      </Menu>
    </div>
  );
}

export function IconOnly() {
  return (
    <Tooltip content="Configurações" type="label">
      <IconButton label="Configurações">
        <Settings />
      </IconButton>
    </Tooltip>
  );
}
