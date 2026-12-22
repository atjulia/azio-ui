import { afterEach } from 'vitest';
import './src/styles/base.css';

afterEach(() => {
  const { documentElement: root } = document;
  root.removeAttribute('dir');
  delete root.dataset['theme'];
});
