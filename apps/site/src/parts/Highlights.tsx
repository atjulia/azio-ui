import { Badge, Button, Field, FieldError, Input, Kbd, Label, Switch } from '@azio-ui/react';
import type { ReactNode } from 'react';

const languages = [
  ['Português', 'R$ 1.234,50'],
  ['English', '$1,234.50'],
  ['Deutsch', '1.234,50 €'],
  ['日本語', '￥1,235'],
] as const;

/** What comes ready, each one with a small picture of it, made with the components themselves. */
export function Highlights() {
  return (
    <ul className="highlights">
      <Highlight
        title="Com a sua marca"
        text="Uma cor já basta para gerar os temas claro e escuro, com o contraste garantido."
      >
        <div className="twins">
          {(['light', 'dark'] as const).map((theme) => (
            <div key={theme} data-theme={theme} className="twin">
              <div>
                <strong>Plano da equipe</strong>
                <Badge variant="success">Ativo</Badge>
              </div>
              <p>Renova em 12 de março.</p>
              <Field orientation="horizontal">
                <Switch defaultChecked />
                <Label>Renovar sozinho</Label>
              </Field>
              <div>
                <Button size="sm">Salvar</Button>
                <Button size="sm" variant="secondary">
                  Cancelar
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Highlight>
      <Highlight
        title="Acessível"
        text="Uso completo pelo teclado, até para mover itens, e HTML nativo sempre que resolve."
      >
        <div className="keys">
          {['Tab', '↑', '↓', 'Enter', 'Esc', 'Espaço'].map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </div>
      </Highlight>
      <Highlight
        title="Formulários com validação"
        text="O navegador verifica, e a mensagem é sua. Também funciona com Zod e react-hook-form."
      >
        <Field required invalid>
          <Label>E-mail</Label>
          <Input defaultValue="ana@exemplo" />
          <FieldError>Digite um e-mail completo, como nome@exemplo.com.</FieldError>
        </Field>
      </Highlight>
      <Highlight
        title="Leve"
        text="Só React e CSS puro. Os tamanhos são comprimidos, sem contar o React."
      >
        <dl className="sizes">
          <div>
            <dt>Um botão</dt>
            <dd>{'< 1 kB'}</dd>
          </div>
          <div>
            <dt>Tudo</dt>
            <dd>{'< 40 kB'}</dd>
          </div>
        </dl>
      </Highlight>
      <Highlight
        title="Em qualquer idioma"
        text="Nenhum texto vem embutido, e o layout acompanha a direção da escrita."
      >
        <dl className="languages">
          {languages.map(([language, value]) => (
            <div key={language}>
              <dt>{language}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </Highlight>
    </ul>
  );
}

function Highlight({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <li>
      {/* A picture: the text below says the same. */}
      <div className="highlights__picture" aria-hidden="true" inert>
        {children}
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
    </li>
  );
}
