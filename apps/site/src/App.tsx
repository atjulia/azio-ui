// The same CSS that the package publishes: the order of the layers and the tokens.
import '../../../packages/react/src/styles/base.css';
import { LucideProvider } from 'lucide-react';
import { ComponentPage } from './pages/ComponentPage.tsx';
import { GuidePage } from './pages/GuidePage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { IndexPage } from './pages/IndexPage.tsx';
import { useAppearance } from './parts/appearance.ts';
import { Header } from './parts/Header.tsx';
import type { Page } from './routes.tsx';
import { url } from './url.ts';

export function App({ page }: { page: Page }) {
  return (
    // What the "Ícones" guide recommends putting at the root of the application.
    <LucideProvider size={16} strokeWidth={2.25}>
      {page.kind === 'frame' ? (
        <Frame page={page} />
      ) : (
        <>
          <a href="#conteudo" className="skip-link">
            Pular para o conteúdo
          </a>
          <Content page={page} />
        </>
      )}
    </LucideProvider>
  );
}

function Content({ page }: { page: Exclude<Page, { kind: 'frame' }> }) {
  switch (page.kind) {
    case 'home':
      return <HomePage />;
    case 'index':
      return <IndexPage {...page} />;
    case 'guide':
      return <GuidePage {...page} />;
    case 'component':
      return <ComponentPage {...page} />;
    case 'missing':
      return (
        <>
          <Header section="" />
          <main id="conteudo" tabIndex={-1} className="page">
            <h1>{page.title}</h1>
            <p className="lead">{page.summary}</p>
            <p>
              <a href={url('/')}>Ir para o início</a>
            </p>
          </main>
        </>
      );
  }
}

/** An example that takes the whole screen. */
function Frame({ page }: { page: Extract<Page, { kind: 'frame' }> }) {
  // Keeps the theme in step with the page around it.
  useAppearance();
  const { Component, centered } = page.example;
  return (
    <div className="frame" data-centered={centered || undefined}>
      <Component />
    </div>
  );
}
