import { Link } from '@azio-ui/react';
import type { MDXComponents } from 'mdx/types';
import type { ReactNode } from 'react';
import { url } from '../url.ts';
import { CodeBlock } from './CodeBlock.tsx';

/** What the guides use without importing. */
const components: MDXComponents = {
  // In the guides, `/guias/temas/` is a page of the site.
  a: ({ href = '', ...props }) => (
    <Link {...props} href={href.startsWith('/') ? url(href) : href} />
  ),
  // As in the pages of the components, the title is its own address.
  h2: ({ id, children }) => (
    <h2 id={id}>
      <a href={`#${id}`}>{children}</a>
    </h2>
  ),
  CodeBlock,
  Demo,
};

/** Components working in the middle of a guide. */
function Demo({ children }: { children: ReactNode }) {
  return (
    <div className="example__box">
      <div className="example__stage">{children}</div>
    </div>
  );
}

export const useMDXComponents = () => components;
