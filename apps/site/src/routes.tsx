import { createElement } from 'react';
import type { ComponentType, ReactNode } from 'react';
import type { MDXContent } from 'mdx/types';
import type { ComponentDocs, ExampleDocs } from '../plugins/docs.ts';
import { componentGroups, slugOf } from './content.ts';
import type { ComponentEntry } from './content.ts';

export interface Example extends ExampleDocs {
  slug: string;
  Component: ComponentType;
  /** In the middle of its area, for what does not take the whole width. */
  centered: boolean;
  /** Needs a page of its own, such as the structure of an application. Its height. */
  frameHeight: number | null;
}

interface Guide {
  slug: string;
  title: string;
  summary: string;
}

export const guides: readonly Guide[] = [
  {
    slug: 'comecar',
    title: 'Começar',
    summary: 'Instale o pacote, importe o CSS e use o primeiro componente.',
  },
  {
    slug: 'temas',
    title: 'Temas',
    summary: 'Claro, escuro e as cores da sua marca, com o contraste conferido.',
  },
  {
    slug: 'formularios',
    title: 'Formulários',
    summary: 'Validação pelo navegador, com a sua mensagem, ou com Zod e react-hook-form.',
  },
  {
    slug: 'icones',
    title: 'Ícones',
    summary: 'Como usar ícones nos componentes, com ou sem texto.',
  },
  {
    slug: 'tokens',
    title: 'Tokens',
    summary: 'As cores, os espaços, os raios e as fontes por trás dos componentes.',
  },
];

export const components = componentGroups.flatMap(({ items }) => items);

export interface PageLink {
  path: string;
  title: string;
  summary: string;
}

/** In the order of the menu: it is also the order of "anterior" and "próxima". */
export const pages: readonly PageLink[] = [
  ...guides.map(({ slug, ...guide }) => ({ ...guide, path: `/guias/${slug}/` })),
  ...components.map(({ name, summary }) => ({
    path: `/componentes/${slugOf(name)}/`,
    title: name,
    summary,
  })),
];

export type Page = { title: string; summary: string } & (
  | { kind: 'home' }
  /** The pictures are only in the HTML that the build writes: the browser does not draw them again. */
  | { kind: 'index'; thumbnails: Record<string, string> | null }
  | { kind: 'missing' }
  | { kind: 'guide'; path: string; Content: MDXContent; headings: Heading[] }
  | {
      kind: 'component';
      path: string;
      entry: ComponentEntry;
      /** Where its code is, in `packages/react/src/components`. */
      folder: string;
      api: ComponentDocs['api'];
      examples: Example[];
    }
  | { kind: 'frame'; example: Example }
);

export interface Heading {
  id: string;
  title: string;
}

type Props = Record<string, unknown>;
type Decorator = (
  Story: ComponentType,
  context: { args: Props; parameters: Parameters },
) => ReactNode;

interface Parameters {
  layout?: 'centered' | 'padded' | 'fullscreen';
  docs?: { story?: { inline?: boolean; iframeHeight?: number } };
}

interface Story {
  args?: Props;
  render?: ComponentType;
  decorators?: Decorator[];
  parameters?: Parameters;
}

type StoriesModule = Record<string, Story> & { default: Story & { component: ComponentType } };

const stories = import.meta.glob<StoriesModule>(
  '../../../packages/react/src/components/*/*.stories.tsx',
);
const storyDocs = import.meta.glob<ComponentDocs>(
  '../../../packages/react/src/components/*/*.stories.tsx',
  { query: '?docs', import: 'default' },
);
const guideContents = import.meta.glob<MDXContent>('./guides/*.mdx', { import: 'default' });
const guideHeadings = import.meta.glob<Heading[]>('./guides/*.mdx', {
  query: '?headings',
  import: 'default',
});

/** The story as a component that takes nothing. */
function toExample(meta: StoriesModule['default'], story: Story, docs: ExampleDocs): Example {
  const args = { ...meta.args, ...story.args };
  const parameters = { ...meta.parameters, ...story.parameters };
  const render = story.render ?? meta.render ?? meta.component;
  let Component: ComponentType = () => createElement(render, args);
  for (const decorate of [...(story.decorators ?? []), ...(meta.decorators ?? [])]) {
    const Inner: ComponentType = Component;
    Component = () => decorate(Inner, { args, parameters });
  }
  const { inline = true, iframeHeight = 500 } = parameters.docs?.story ?? {};
  return {
    ...docs,
    slug: slugOf(docs.name),
    Component,
    centered: (parameters.layout ?? 'centered') === 'centered',
    frameHeight: inline ? null : iframeHeight,
  };
}

const nameOf = (file: string) => file.slice(file.lastIndexOf('/') + 1, -'.stories.tsx'.length);

/** What has examples but is not in `content.ts`, and would be left out without a warning. */
export const unlisted = Object.keys(stories)
  .map(nameOf)
  .filter((name) => !components.some((entry) => entry.name === name));

export async function loadComponent(entry: ComponentEntry) {
  // The folder may have the name of another component.
  const file = Object.keys(stories).find((path) => nameOf(path) === entry.name)!;
  const [module, docs] = await Promise.all([stories[file]!(), storyDocs[file]!()]);
  return {
    folder: file.split('/').at(-2)!,
    api: docs.api,
    examples: docs.examples.map((item) => toExample(module.default, module[item.name]!, item)),
  };
}

const missing: Page = {
  kind: 'missing',
  title: 'Página não encontrada',
  summary: 'O endereço pode ter mudado.',
};

export async function loadPage(path: string): Promise<Page> {
  const [section, slug, example] = path.split('/').filter(Boolean);

  if (!section) {
    return {
      kind: 'home',
      title: 'AzioUI: componentes React acessíveis, com a cara da sua marca',
      summary:
        'Design system para React com mais de 50 componentes acessíveis, formulários com validação e as cores da sua marca.',
    };
  }

  if (section === 'guias') {
    const guide = guides.find((item) => item.slug === slug);
    if (!guide) return missing;
    const file = `./guides/${guide.slug}.mdx`;
    const [Content, headings] = await Promise.all([guideContents[file]!(), guideHeadings[file]!()]);
    return { kind: 'guide', path, Content, headings, title: guide.title, summary: guide.summary };
  }

  if (section === 'componentes' && !slug) {
    const isDrawn = import.meta.env.SSR || import.meta.env.DEV;
    return {
      kind: 'index',
      title: 'Componentes',
      summary: 'Todos os componentes do Azio, por assunto.',
      thumbnails: isDrawn ? await (await import('./thumbnails.tsx')).drawThumbnails() : null,
    };
  }

  const entry = components.find(({ name }) => slugOf(name) === slug);
  if (!entry) return missing;
  if (section === 'componentes') {
    const { folder, api, examples } = await loadComponent(entry);
    return {
      kind: 'component',
      path,
      entry,
      folder,
      api,
      examples,
      title: entry.name,
      summary: entry.summary,
    };
  }

  if (section === 'exemplo') {
    const { examples } = await loadComponent(entry);
    const found = examples.find((item) => item.slug === example);
    if (found) {
      return { kind: 'frame', example: found, title: `${entry.name}: ${found.title}`, summary: '' };
    }
  }
  return missing;
}
