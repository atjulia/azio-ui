import { Button } from '../Button/Button.js';
import { Link } from './Link.js';

export function Default() {
  return <Link href="#ajuda">Central de ajuda</Link>;
}

export function InText() {
  return (
    <p style={{ margin: 0, maxInlineSize: '24rem' }}>
      Ao continuar, você concorda com os <Link href="#termos">termos de uso</Link> e com a{' '}
      <Link href="#privacidade">política de privacidade</Link>.
    </p>
  );
}

/** Quando não usar: se clicar faz algo em vez de levar a outro lugar, use `Button`. */
export function WhenNotToUse() {
  return <Button variant="ghost">Desfazer</Button>;
}
