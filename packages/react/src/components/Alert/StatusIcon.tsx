import type { ReactNode } from 'react';

const CIRCLE = <circle cx="8" cy="8" r="6.25" />;

const ICONS = {
  neutral: (
    <>
      {CIRCLE}
      <path d="M8 7.5v3.25M8 5.25v.01" />
    </>
  ),
  success: (
    <>
      {CIRCLE}
      <path d="M5.5 8.25l1.75 1.75 3.25-3.75" />
    </>
  ),
  warning: <path d="M8 2.25L14.25 13.25H1.75zM8 6.75v2.75M8 11.25v.01" />,
  danger: (
    <>
      {CIRCLE}
      <path d="M8 5v3.5M8 10.75v.01" />
    </>
  ),
} satisfies Record<string, ReactNode>;

/** Ícone decorativo de cada variante de status. Interno: usado por Alert e Toast. */
export function StatusIcon({
  variant,
  className,
}: {
  variant: keyof typeof ICONS;
  className: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[variant]}
    </svg>
  );
}
