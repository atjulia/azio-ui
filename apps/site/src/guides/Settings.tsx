import {
  Alert,
  AlertTitle,
  Button,
  Checkbox,
  Field,
  Input,
  Label,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
} from '@azio-ui/react';

/** Has both colors a theme changes: the one of the actions and the one of what is selected. */
export function Settings() {
  return (
    <Tabs defaultValue="geral">
      <TabList aria-label="Configurações">
        <Tab value="geral">Geral</Tab>
        <Tab value="avisos">Avisos</Tab>
      </TabList>
      <TabPanel value="geral">
        <div className="settings">
          <Field>
            <Label>Nome da equipe</Label>
            <Input defaultValue="Estúdio Aurora" />
          </Field>
          <Field orientation="horizontal">
            <Checkbox defaultChecked />
            <Label>Enviar resumo semanal</Label>
          </Field>
          <Field orientation="horizontal">
            <Switch defaultChecked />
            <Label>Modo compacto</Label>
          </Field>
          <div className="settings__actions">
            <Button>Salvar</Button>
            <Button variant="secondary">Cancelar</Button>
          </div>
        </div>
      </TabPanel>
      <TabPanel value="avisos">
        <Alert variant="success">
          <AlertTitle>As cores de situação não mudam</AlertTitle>
          Sucesso, atenção e perigo têm o mesmo significado em qualquer marca.
        </Alert>
      </TabPanel>
    </Tabs>
  );
}
