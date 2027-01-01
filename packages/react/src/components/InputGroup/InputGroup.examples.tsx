import { Eye, EyeOff, Search, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { Field } from '../Field/Field.js';
import { IconButton } from '../IconButton/IconButton.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { InputGroup } from './InputGroup.js';

function PasswordField() {
  const [visible, setVisible] = useState(false);
  return (
    <Field>
      <Label>Senha</Label>
      <InputGroup>
        <Input type={visible ? 'text' : 'password'} autoComplete="current-password" />
        <IconButton
          size="sm"
          label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff /> : <Eye />}
        </IconButton>
      </InputGroup>
    </Field>
  );
}

export function Password() {
  return <PasswordField />;
}

function SearchField() {
  const [query, setQuery] = useState('Viagem');
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <InputGroup>
      <Search />
      <Input
        ref={inputRef}
        type="search"
        aria-label="Buscar projetos"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {query && (
        <IconButton
          size="sm"
          label="Limpar busca"
          onClick={() => {
            setQuery('');
            inputRef.current?.focus();
          }}
        >
          <X />
        </IconButton>
      )}
    </InputGroup>
  );
}

export function SearchWithClear() {
  return <SearchField />;
}

export function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--azio-space-3)' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <InputGroup key={size}>
          <Search />
          <Input size={size} aria-label={`Busca ${size}`} defaultValue="Viagem" />
          <IconButton size="sm" label="Limpar busca">
            <X />
          </IconButton>
        </InputGroup>
      ))}
    </div>
  );
}
