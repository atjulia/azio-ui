import { DocsLayout } from '../parts/DocsLayout.tsx';
import type { Page } from '../routes.tsx';

type Props = Extract<Page, { kind: 'guide' }>;

export function GuidePage({ path, title, summary, Content, headings }: Props) {
  const slug = path.split('/').at(-2)!;
  return (
    <DocsLayout
      section="guide"
      path={path}
      title={title}
      summary={summary}
      headings={headings}
      source={`apps/site/src/guides/${slug}.mdx`}
    >
      <div className="prose">
        <Content />
      </div>
    </DocsLayout>
  );
}
