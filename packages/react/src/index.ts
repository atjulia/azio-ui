// Precisa vir primeiro: define a ordem das camadas CSS antes do CSS dos componentes.
import './styles/base.css';

export { Button } from './components/Button/index.js';
export type { ButtonProps, ButtonSize, ButtonVariant } from './components/Button/index.js';

export { Field, FieldDescription, FieldError } from './components/Field/index.js';
export type {
  FieldDescriptionProps,
  FieldErrorProps,
  FieldProps,
} from './components/Field/index.js';

export { Input } from './components/Input/index.js';
export type { InputProps, InputSize, InputType } from './components/Input/index.js';

export { Label } from './components/Label/index.js';
export type { LabelProps } from './components/Label/index.js';
