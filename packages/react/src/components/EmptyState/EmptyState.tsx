import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import { Button } from '../Button/index.js';
import './EmptyState.css';

export interface EmptyStateProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  /** Decorative icon at the top. */
  icon?: ReactNode;
  /** What there is not, or what the person can do here: "No tasks yet". */
  title: ReactNode;
  /** Heading level of the title. Follow the outline of the page. */
  level?: 2 | 3 | 4 | 5 | 6;
  description?: ReactNode;
  /** What to do next: usually one `Button`. */
  children?: ReactNode;
}

/**
 * Takes the place of a list or page that has nothing to show, and says what to do about it.
 *
 * ```tsx
 * <EmptyState icon={<Inbox />} title="No tasks yet" description="Create the first one.">
 *   <Button>New task</Button>
 * </EmptyState>
 * ```
 */
export function EmptyState({
  icon,
  title,
  level = 3,
  description,
  className,
  children,
  ...props
}: EmptyStateProps) {
  const Heading = `h${level}` as const;
  return (
    <div {...props} className={cx('azio-empty-state', className)}>
      {icon && (
        <span aria-hidden="true" className="azio-empty-state__icon">
          {icon}
        </span>
      )}
      <Heading className="azio-empty-state__title">{title}</Heading>
      {description && <p className="azio-empty-state__description">{description}</p>}
      {children && <div className="azio-empty-state__actions">{children}</div>}
    </div>
  );
}

export interface ErrorStateProps extends Omit<EmptyStateProps, 'children'> {
  /** Text of the button, such as "Try again". */
  retryLabel: ReactNode;
  onRetry: () => void;
  /** Trying again. */
  loading?: boolean;
}

/**
 * Takes the place of what could not be loaded. The screen reader announces it when it appears. For a
 * problem that leaves the content on screen, use `Alert`.
 */
export function ErrorState({
  icon = <CloudOff />,
  retryLabel,
  onRetry,
  loading = false,
  className,
  ...props
}: ErrorStateProps) {
  return (
    <EmptyState role="alert" {...props} icon={icon} className={cx('azio-error-state', className)}>
      <Button variant="secondary" loading={loading} onClick={onRetry}>
        {retryLabel}
      </Button>
    </EmptyState>
  );
}

function CloudOff() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 3l18 18M5.8 5.8A7 7 0 0 0 9 19h8.5c.4 0 .9-.1 1.3-.2M21.5 16.5A4.5 4.5 0 0 0 17.5 10h-1.8A7 7 0 0 0 10 5.1" />
    </svg>
  );
}
