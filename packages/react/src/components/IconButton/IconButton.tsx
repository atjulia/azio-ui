import { cx } from '../../utils/cx.js';
import { Button } from '../Button/Button.js';
import type { ButtonProps } from '../Button/Button.js';
import './IconButton.css';

export interface IconButtonProps extends Omit<ButtonProps, 'aria-label'> {
  /** What the button does. There is no visible text, so screen readers rely on it. */
  label: string;
}

/**
 * A square button with nothing but an icon. When the icon alone may not be understood, wrap it in a
 * `Tooltip` or use a `Button` with text.
 *
 * ```tsx
 * <IconButton label="Close">
 *   <X />
 * </IconButton>
 * ```
 */
export function IconButton({ label, variant = 'ghost', className, ...props }: IconButtonProps) {
  return (
    <Button
      {...props}
      variant={variant}
      aria-label={label}
      className={cx('azio-icon-button', className)}
    />
  );
}
