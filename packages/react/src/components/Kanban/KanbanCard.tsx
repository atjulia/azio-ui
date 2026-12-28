import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { CategoryColor } from '../../styles/category.js';
import { cx } from '../../utils/cx.js';
import '../../styles/category.css';
import './KanbanCard.css';

export interface KanbanCardProps extends Omit<ComponentPropsWithRef<'div'>, 'color'> {
  /** Cor do assunto do cartão. O cabeçalho, os ícones e o `StepProgress` dentro dele a seguem. */
  color?: CategoryColor;
}

/**
 * Organiza o conteúdo de um cartão do `Kanban`. As peças são opcionais, vão em qualquer ordem e se
 * misturam com o que for seu: `Badge`, `StepProgress`, imagem, botão.
 *
 * ```tsx
 * <Kanban
 *   renderCard={(ticket) => (
 *     <KanbanCard color="cyan">
 *       <KanbanCardHeader>{ticket.product}</KanbanCardHeader>
 *       <KanbanCardTitle>{ticket.title}</KanbanCardTitle>
 *       <KanbanCardRow variant="subtle" end={ticket.due}>{ticket.owner}</KanbanCardRow>
 *     </KanbanCard>
 *   )}
 *   …
 * />
 * ```
 */
export function KanbanCard({ color, className, ...props }: KanbanCardProps) {
  return (
    <div
      {...props}
      className={cx('azio-category azio-kanban-card', className)}
      data-color={color}
    />
  );
}

export type KanbanCardHeaderProps = ComponentPropsWithRef<'div'>;

/** Linha curta acima do título, na cor do cartão: assunto, código ou origem, com ou sem ícone. */
export function KanbanCardHeader({ className, ...props }: KanbanCardHeaderProps) {
  return <div {...props} className={cx('azio-kanban-card-header', className)} />;
}

export type KanbanCardTitleProps = ComponentPropsWithRef<'p'>;

/** Não é um cabeçalho, para não alterar a estrutura de títulos da página. Pode conter um link. */
export function KanbanCardTitle({ className, ...props }: KanbanCardTitleProps) {
  return <p {...props} className={cx('azio-kanban-card-title', className)} />;
}

export type KanbanCardRowVariant = 'default' | 'subtle';

export interface KanbanCardRowProps extends ComponentPropsWithRef<'div'> {
  /** Conteúdo na ponta oposta. Passa para a linha de baixo se não couber. */
  end?: ReactNode;
  /** `subtle` para informação de apoio. */
  variant?: KanbanCardRowVariant;
}

/**
 * Linha com conteúdo no começo e, se quiser, no fim. Um ícone que informa algo sozinho precisa de
 * nome: `role="img"` e `aria-label`.
 */
export function KanbanCardRow({
  end,
  variant = 'default',
  className,
  children,
  ...props
}: KanbanCardRowProps) {
  return (
    <div {...props} className={cx('azio-kanban-card-row', className)} data-variant={variant}>
      <div className="azio-kanban-card-row__start">{children}</div>
      {end && <div className="azio-kanban-card-row__end">{end}</div>}
    </div>
  );
}
