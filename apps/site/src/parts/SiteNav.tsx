import { componentGroups, slugOf } from '../content.ts';
import { guides } from '../routes.tsx';
import { url } from '../url.ts';

const groups = [
  {
    label: 'Guias',
    items: guides.map(({ slug, title }) => ({ title, path: `/guias/${slug}/` })),
  },
  ...componentGroups.map(({ label, items }) => ({
    label,
    items: items.map(({ name }) => ({ title: name, path: `/componentes/${slugOf(name)}/` })),
  })),
];

/** Every page of the documentation. */
export function SiteNav({ path, label }: { path?: string | undefined; label: string }) {
  return (
    <nav aria-label={label} className="site-nav">
      {groups.map((group) => (
        <section key={group.label}>
          <h2>{group.label}</h2>
          <ul>
            {group.items.map((item) => (
              <li key={item.path}>
                <a href={url(item.path)} aria-current={item.path === path ? 'page' : undefined}>
                  {item.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
}
