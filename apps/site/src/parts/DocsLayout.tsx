import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { pages } from '../routes.tsx';
import type { Heading } from '../routes.tsx';
import { REPOSITORY, url } from '../url.ts';
import { Header } from './Header.tsx';
import { SiteNav } from './SiteNav.tsx';
import { Text } from './Text.tsx';

export interface DocsLayoutProps {
  section: 'guide' | 'component';
  path: string;
  title: string;
  summary: string;
  /** What goes in "Nesta página". */
  headings: readonly Heading[];
  /** Where this page is written, in the repository. */
  source: string;
  children: ReactNode;
}

export function DocsLayout({
  section,
  path,
  title,
  summary,
  headings,
  source,
  children,
}: DocsLayoutProps) {
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Each page is a new document: without this, the menu would always go back to the top.
  useEffect(() => {
    const sidebar = sidebarRef.current;
    const link = sidebar?.querySelector<HTMLElement>('[aria-current]');
    if (sidebar && link) sidebar.scrollTop = link.offsetTop - sidebar.clientHeight / 3;
  }, []);

  const index = pages.findIndex((page) => page.path === path);
  const previous = pages[index - 1];
  const next = pages[index + 1];

  return (
    <>
      <Header section={section} path={path} />
      <div className="docs">
        <div ref={sidebarRef} className="docs__sidebar">
          <SiteNav path={path} label="Documentação" />
        </div>
        <main id="conteudo" tabIndex={-1} className="docs__main">
          <div className="docs__title">
            <h1>{title}</h1>
            <nav aria-label="Anterior e próxima">
              {previous && (
                <a href={url(previous.path)} title={previous.title}>
                  <ArrowLeft />
                  <span className="sr-only">Anterior: {previous.title}</span>
                </a>
              )}
              {next && (
                <a href={url(next.path)} title={next.title}>
                  <ArrowRight />
                  <span className="sr-only">Próxima: {next.title}</span>
                </a>
              )}
            </nav>
          </div>
          <p className="lead">
            <Text>{summary}</Text>
          </p>
          {children}
          <footer className="docs__footer">
            <nav aria-label="Páginas vizinhas" className="neighbors">
              {previous && (
                <a href={url(previous.path)} rel="prev">
                  <span>Anterior</span>
                  {previous.title}
                </a>
              )}
              {next && (
                <a href={url(next.path)} rel="next">
                  <span>Próxima</span>
                  {next.title}
                </a>
              )}
            </nav>
            <a href={`${REPOSITORY}/tree/main/${source}`}>Ver esta página no GitHub</a>
          </footer>
        </main>
        <Toc headings={headings} />
      </div>
    </>
  );
}

/** The sections of the page, with the one on screen marked. */
function Toc({ headings }: { headings: readonly Heading[] }) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const sections = headings.flatMap(({ id }) => document.getElementById(id) ?? []);
    const onScroll = () => {
      // The last one that went past the top of the page, just below the header.
      const passed = sections.filter((item) => item.getBoundingClientRect().top < 120);
      const isEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
      // The last sections do not get to the top: there, the one that was chosen counts.
      const chosen = sections.find(({ id }) => location.hash === `#${id}`);
      setCurrent((isEnd ? (chosen ?? sections.at(-1)) : passed.at(-1))?.id ?? null);
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('hashchange', onScroll);
    return () => {
      removeEventListener('scroll', onScroll);
      removeEventListener('hashchange', onScroll);
    };
  }, [headings]);

  if (headings.length < 2) return <div />;
  return (
    <nav aria-label="Nesta página" className="toc">
      <h2>Nesta página</h2>
      <ul>
        {headings.map(({ id, title }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={id === current ? 'location' : undefined}>
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
