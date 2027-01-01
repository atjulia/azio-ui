import { Button } from '../Button/Button.js';
import { Link } from '../Link/Link.js';
import { Separator } from './Separator.js';

/** Não tem margem: o espaço vem do `gap` de onde ele está. */
export function Default() {
  return (
    <div style={{ display: 'grid', gap: 'var(--azio-space-4)' }}>
      <span>Dados da conta</span>
      <Separator />
      <span>Preferências</span>
    </div>
  );
}

/** Um texto curto no meio, lido normalmente pelo leitor de tela. */
export function WithText() {
  return (
    <div style={{ display: 'grid', gap: 'var(--azio-space-4)' }}>
      <Button>Entrar com e-mail</Button>
      <Separator>ou</Separator>
      <Button variant="secondary">Criar uma conta</Button>
    </div>
  );
}

/** Entre itens lado a lado, em um contêiner `flex` ou `grid`. Aqui é só visual: são links separados. */
export function Vertical() {
  return (
    <div style={{ display: 'flex', gap: 'var(--azio-space-3)', alignItems: 'center' }}>
      <Link href="#ajuda">Ajuda</Link>
      <Separator orientation="vertical" decorative />
      <Link href="#privacidade">Privacidade</Link>
      <Separator orientation="vertical" decorative />
      <Link href="#termos">Termos</Link>
    </div>
  );
}

/** Quando não usar: títulos e espaço já separam as seções. Linhas demais deixam a tela pesada. */
export function WhenNotToUse() {
  return (
    <div style={{ display: 'grid', gap: 'var(--azio-space-6)' }}>
      {['Perfil', 'Segurança'].map((title) => (
        <section key={title}>
          <h3 style={{ margin: 0, fontSize: 'var(--azio-font-size-md)' }}>{title}</h3>
          <span>O espaço já mostra onde começa cada seção.</span>
        </section>
      ))}
    </div>
  );
}
