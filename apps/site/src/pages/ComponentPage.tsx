import { Badge } from '@azio-ui/react';
import type { ApiData, PropData } from '../../plugins/api.ts';
import { slugOf } from '../content.ts';
import { CodeBlock } from '../parts/CodeBlock.tsx';
import { DocsLayout } from '../parts/DocsLayout.tsx';
import { Preview } from '../parts/Preview.tsx';
import { Text } from '../parts/Text.tsx';
import type { Page } from '../routes.tsx';

type Props = Extract<Page, { kind: 'component' }>;

export function ComponentPage({ path, entry, folder, api, examples, summary }: Props) {
  const names = api.map(({ name }) => name);
  const line = `import { ${names.join(', ')} } from '@azio-ui/react';`;
  const code =
    line.length <= 84 ? line : `import {\n  ${names.join(',\n  ')},\n} from '@azio-ui/react';`;
  // The advice comes after the examples of what to do.
  const ordered = [...examples].sort(
    (a, b) => Number(a.name === 'WhenNotToUse') - Number(b.name === 'WhenNotToUse'),
  );
  return (
    <DocsLayout
      section="component"
      path={path}
      title={entry.name}
      summary={summary}
      source={`packages/react/src/components/${folder}`}
      headings={[
        ...ordered.map(({ slug, title }) => ({ id: slug, title })),
        { id: 'props', title: 'Props' },
      ]}
    >
      <CodeBlock code={code} html={importHtml(names, code.includes('\n'))} label="a importação" />
      {ordered.map((example) => (
        <Preview key={example.name} example={example} slug={slugOf(entry.name)} />
      ))}
      <section aria-labelledby="props">
        <h2 id="props">
          <a href="#props">Props</a>
        </h2>
        {api.map((item) => (
          <Api key={item.name} {...item} />
        ))}
      </section>
    </DocsLayout>
  );
}

/** Written by hand, to not need the highlighter in the page. */
function importHtml(names: string[], isLong: boolean) {
  const keyword = (text: string) => `<span style="color:var(--code-token-keyword)">${text}</span>`;
  const list = isLong ? `{\n  ${names.join(',\n  ')},\n}` : `{ ${names.join(', ')} }`;
  return `${keyword('import')} ${list} ${keyword('from')} <span style="color:var(--code-token-string-expression)">'@azio-ui/react'</span>;`;
}

function Api({ name, element, props }: ApiData) {
  return (
    <section className="api" aria-labelledby={`props-${name}`}>
      <h3 id={`props-${name}`}>{name}</h3>
      {/^[a-z]/.test(name) && <p>Função. Estas são as opções, no último argumento.</p>}
      {element && (
        <p>
          {props.length > 0 ? 'Aceita também os atributos de ' : 'Aceita só os atributos de '}
          <code>{`<${element}>`}</code>.
        </p>
      )}
      {props.length > 0 && (
        <dl>
          {props.map((prop) => (
            <Prop key={prop.name} {...prop} />
          ))}
        </dl>
      )}
    </section>
  );
}

function Prop({ name, type, required, defaultValue, text }: PropData) {
  return (
    <div className="prop">
      <dt>
        <code className="prop__name">{name}</code>
        {required && <Badge>Obrigatória</Badge>}
      </dt>
      <dd>
        <p className="prop__type">
          <code>{type}</code>
          {defaultValue && (
            <span>
              {' '}
              Padrão: <code>{defaultValue}</code>
            </span>
          )}
        </p>
        {/* It comes from the code, which is in English. */}
        {text && (
          <div lang="en">
            <Description>{text}</Description>
          </div>
        )}
      </dd>
    </div>
  );
}

/** Paragraphs and lists, as they are in the comments of the code. */
function Description({ children }: { children: string }) {
  const blocks = children
    // An example in the comment repeats what the page already shows.
    .replace(/```[\s\S]*?```/g, '')
    .split(/\n\s*\n|\n(?=- )/)
    .map((block) => block.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean);
  const isItem = (block: string) => block.startsWith('- ');
  const items = blocks.filter(isItem);
  return (
    <>
      {blocks.map((block, index) => {
        if (!isItem(block)) {
          return (
            <p key={block}>
              <Text>{block}</Text>
            </p>
          );
        }
        // One list, in the place of its first item.
        if (index > 0 && isItem(blocks[index - 1]!)) return null;
        return (
          <ul key={block}>
            {items.map((item) => (
              <li key={item}>
                <Text>{item.slice(2)}</Text>
              </li>
            ))}
          </ul>
        );
      })}
    </>
  );
}
