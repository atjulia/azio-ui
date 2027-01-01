import { Link } from '@azio-ui/react';
import type { ReactNode } from 'react';

const INLINE = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;

/** The little Markdown that the comments of the code use: code, bold and links. */
export function Text({ children }: { children: string }) {
  const parts: ReactNode[] = [];
  let end = 0;
  for (const match of children.matchAll(INLINE)) {
    const [all, code, bold, label, href] = match;
    parts.push(children.slice(end, match.index));
    end = match.index + all.length;
    const key = match.index;
    if (code) parts.push(<code key={key}>{code}</code>);
    else if (bold) parts.push(<strong key={key}>{bold}</strong>);
    else {
      parts.push(
        <Link key={key} href={href}>
          {label}
        </Link>,
      );
    }
  }
  parts.push(children.slice(end));
  return <>{parts}</>;
}
