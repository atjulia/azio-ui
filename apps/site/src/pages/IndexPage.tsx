import { componentGroups, slugOf } from '../content.ts';
import { Header } from '../parts/Header.tsx';
import type { Page } from '../routes.tsx';
import { url } from '../url.ts';

type Props = Extract<Page, { kind: 'index' }>;

const idOf = (label: string) => slugOf(label.replaceAll(' ', '-'));

export function IndexPage({ title, summary, thumbnails }: Props) {
  return (
    <>
      <Header section="component" path="/componentes/" />
      <main id="conteudo" tabIndex={-1} className="page index">
        <div className="index__header">
          <h1>{title}</h1>
          <p className="lead">{summary}</p>
          <nav aria-label="Assuntos" className="index__groups">
            {componentGroups.map(({ label, items }) => (
              <a key={label} href={`#${idOf(label)}`}>
                {label} <span>{items.length}</span>
              </a>
            ))}
          </nav>
        </div>
        {componentGroups.map(({ label, items }) => (
          <section key={label} aria-labelledby={idOf(label)}>
            <h2 id={idOf(label)}>{label}</h2>
            <ul>
              {items.map(({ name, summary }) => (
                <li key={name}>
                  <div
                    className="index__picture"
                    aria-hidden="true"
                    inert
                    // The browser keeps what came in the page.
                    suppressHydrationWarning
                    dangerouslySetInnerHTML={{ __html: thumbnails?.[name] ?? '' }}
                  />
                  <a href={url(`/componentes/${slugOf(name)}/`)}>{name}</a>
                  <p>{summary}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </>
  );
}
