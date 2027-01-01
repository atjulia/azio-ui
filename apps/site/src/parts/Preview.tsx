import { Link } from '@azio-ui/react';
import type { Example } from '../routes.tsx';
import { url } from '../url.ts';
import { CodeBlock } from './CodeBlock.tsx';
import { Text } from './Text.tsx';

/** An example, working, with its code. */
export function Preview({ example, slug }: { example: Example; slug: string }) {
  const { Component, title, text, code, html, centered, frameHeight } = example;
  const frame = url(`/exemplo/${slug}/${example.slug}/`);
  return (
    <section className="example" aria-labelledby={example.slug}>
      <h2 id={example.slug}>
        <a href={`#${example.slug}`}>{title}</a>
      </h2>
      {text && (
        <p>
          <Text>{text}</Text>
        </p>
      )}
      <div className="example__box">
        {frameHeight === null ? (
          <div className="example__stage" data-centered={centered || undefined}>
            <Component />
          </div>
        ) : (
          <iframe
            className="example__frame"
            title={`Exemplo: ${title}`}
            src={frame}
            loading="lazy"
            style={{ blockSize: frameHeight }}
          />
        )}
        <CodeBlock code={code} html={html} label={`o código de “${title}”`} />
      </div>
      {frameHeight !== null && (
        <p>
          <Link href={frame}>Abrir o exemplo em tela cheia</Link>
        </p>
      )}
    </section>
  );
}
