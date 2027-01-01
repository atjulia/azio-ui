import { ArrowRight } from 'lucide-react';
import { version } from '../../../../packages/react/package.json';
import { BrandDots } from '../parts/BrandDots.tsx';
import { CopyButton } from '../parts/CodeBlock.tsx';
import { CHANGELOG, Header } from '../parts/Header.tsx';
import { Highlights } from '../parts/Highlights.tsx';
import { Showcase } from '../parts/Showcase.tsx';
import { REPOSITORY, url } from '../url.ts';

const INSTALL = 'npm install @azio-ui/react';

export function HomePage() {
  return (
    <>
      <Header section="home" />
      <main id="conteudo" tabIndex={-1} className="home">
        <div className="hero">
          <a href={CHANGELOG} className="news">
            <span>{version}</span> Veja o que mudou <ArrowRight />
          </a>
          <h1>
            Componentes React acessíveis, <em>com a cara da sua marca</em>
          </h1>
          <p className="lead">
            Mais de 50 componentes prontos para usar, com validação de formulários, temas claro e
            escuro e nenhuma dependência de terceiros.
          </p>
          <Actions />
          <div className="hero__brand">
            <p>Experimente a sua cor</p>
            <BrandDots />
          </div>
        </div>

        <section aria-labelledby="em-uso" className="wall">
          <h2 id="em-uso" className="sr-only">
            Componentes em uso
          </h2>
          <Showcase />
        </section>

        <section aria-labelledby="motivos" className="section">
          <div className="section__header">
            <h2 id="motivos">
              O que vem pronto, <em>sem configurar</em>
            </h2>
            <p>
              Cada mudança passa por testes no Chromium, no Firefox e no WebKit, o motor do Safari.
            </p>
          </div>
          <Highlights />
        </section>

        <section aria-labelledby="instalar" className="section start">
          <h2 id="instalar">Comece com um comando</h2>
          <div className="install">
            <code>{INSTALL}</code>
            <CopyButton text={INSTALL} label="o comando de instalação" />
          </div>
          <Actions />
        </section>
      </main>
      <footer className="footer">
        <p>
          Licença MIT. O código está no <a href={REPOSITORY}>GitHub</a>, e os pacotes, no{' '}
          <a href="https://www.npmjs.com/package/@azio-ui/react">npm</a>.
        </p>
      </footer>
    </>
  );
}

function Actions() {
  return (
    <div className="actions">
      <a
        className="azio-button"
        data-variant="primary"
        data-size="lg"
        href={url('/guias/comecar/')}
      >
        Começar
      </a>
      <a
        className="azio-button"
        data-variant="secondary"
        data-size="lg"
        href={url('/componentes/')}
      >
        Ver componentes
      </a>
    </div>
  );
}
