import { Button, IconButton } from '@azio-ui/react';
import { Check, Copy } from 'lucide-react';
import { useEffect, useId, useState } from 'react';

export interface CodeBlockProps {
  code: string;
  /** The same code, highlighted when the site was built. */
  html: string;
  /** What the button copies, for the screen reader. */
  label?: string;
}

/** More than this, and the code starts cut. */
const LINES = 14;

export function CodeBlock({ code, html, label = 'código' }: CodeBlockProps) {
  const id = useId();
  const isLong = code.split('\n').length > LINES + 4;
  const [isOpen, setIsOpen] = useState(false);
  const isCut = isLong && !isOpen;
  return (
    <div className="code" data-cut={isCut || undefined}>
      <CopyButton text={code} label={label} />
      {/* It scrolls sideways, and has to do it with the keyboard too. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <pre id={id} tabIndex={0} inert={isCut} aria-label="Código" role="group">
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
      {isLong && (
        <div className="code__more">
          <Button
            size="sm"
            variant="secondary"
            aria-expanded={isOpen}
            aria-controls={id}
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? 'Mostrar menos' : 'Mostrar todo o código'}
          </Button>
        </div>
      )}
    </div>
  );
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [isCopied]);

  return (
    <span className="copy">
      <IconButton
        size="sm"
        label={`Copiar ${label}`}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setIsCopied(true);
          } catch {
            // The browser refused: the code can still be selected.
          }
        }}
      >
        {isCopied ? <Check /> : <Copy />}
      </IconButton>
      <span role="status" className="sr-only">
        {isCopied && 'Copiado.'}
      </span>
    </span>
  );
}
