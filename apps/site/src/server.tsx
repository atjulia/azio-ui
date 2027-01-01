import { renderToString } from 'react-dom/server';
import { App } from './App.tsx';
import { loadPage, pages, unlisted } from './routes.tsx';

if (unlisted.length > 0) {
  throw new Error(`Add to src/content.ts: ${unlisted.join(', ')}.`);
}

/** Every page of the site. The ones with a single example come from the component they belong to. */
export const paths = ['/', '/componentes/', ...pages.map(({ path }) => path), '/404/'];

export async function render(path: string) {
  const page = await loadPage(path);
  const frames =
    page.kind === 'component'
      ? page.examples
          .filter(({ frameHeight }) => frameHeight !== null)
          .map(({ slug }) => `${path.replace('/componentes/', '/exemplo/')}${slug}/`)
      : [];
  return {
    html: renderToString(<App page={page} />),
    title: page.kind === 'home' ? page.title : `${page.title} · AzioUI`,
    summary: page.summary,
    /** An example on its own is not a page to be found in a search. */
    hidden: page.kind === 'frame' || page.kind === 'missing',
    frames,
  };
}
