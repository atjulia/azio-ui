import { MenuTrigger } from '../components/Menu/index.js';
import { cx } from './cx.js';
import '../styles/reorder.css';

interface MoveTriggerProps {
  'aria-label': string;
  className?: string;
}

/** Handle of an item that can be dragged. It opens a menu with the same moves, for those who do not drag. */
export function MoveTrigger({ className, ...props }: MoveTriggerProps) {
  return (
    <MenuTrigger
      {...props}
      variant="ghost"
      size="sm"
      className={cx('azio-reorder-handle', className)}
    >
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
        <path d="M6 2.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM10 2.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM6 6.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM10 6.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM6 10.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM10 10.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z" />
      </svg>
    </MenuTrigger>
  );
}
