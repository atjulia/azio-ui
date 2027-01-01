/** The picture of each component in the list. Only HTML: it does not respond, and takes no JavaScript. */
import { LucideProvider } from 'lucide-react';
import { renderToStaticMarkup } from 'react-dom/server';
import { slugOf } from './content.ts';
import { pictures } from './parts/pictures.tsx';
import { components, loadComponent } from './routes.tsx';

/** Already open, and in its place in the page instead of over it. */
const open = (html: string) =>
  html.replaceAll('<dialog', '<dialog open=""').replace(/ popover="\w*"/g, '');

export async function drawThumbnails() {
  const drawn = components.map(async (entry) => {
    const { Component: Own, width, zoom, fromTop, full, isOpen } = pictures[entry.name] ?? {};
    const Component = Own ?? (await loadComponent(entry)).examples[0]!.Component;
    const html = renderToStaticMarkup(
      <LucideProvider size={16} strokeWidth={2.25}>
        <div
          className="picture"
          data-from-top={fromTop}
          data-full={full}
          style={{ inlineSize: width, zoom }}
        >
          <Component />
        </div>
      </LucideProvider>,
      { identifierPrefix: `${slugOf(entry.name)}-` },
    );
    return [entry.name, isOpen ? open(html) : html] as const;
  });
  return Object.fromEntries(await Promise.all(drawn));
}
