import type { ComponentPropsWithRef } from 'react';
import { cx } from '../../utils/cx.js';
import './InputGroup.css';

export type InputGroupProps = ComponentPropsWithRef<'div'>;

/**
 * Puts an icon at the start of an `Input`, an `IconButton` at the end, or both. The icon is
 * decorative: the name of the field comes from its `Label`.
 *
 * ```tsx
 * <InputGroup>
 *   <Search />
 *   <Input type="search" />
 *   <IconButton size="sm" label="Clear search">
 *     <X />
 *   </IconButton>
 * </InputGroup>
 * ```
 */
export function InputGroup({ className, ...props }: InputGroupProps) {
  return <div {...props} className={cx('azio-input-group', className)} />;
}
