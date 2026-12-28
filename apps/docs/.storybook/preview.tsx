import type { Decorator, Preview } from '@storybook/react-vite';
import { LucideProvider } from 'lucide-react';
// Mesmo CSS base que o pacote publica: ordem das camadas + tokens.
import '../../../packages/react/src/styles/base.css';
import './preview.css';
import { applyTheme, ThemedDocsContainer } from './ThemedDocsContainer.tsx';

const withRoot: Decorator = (Story, context) => {
  applyTheme(context.globals['theme'] as string);
  return (
    // O que a página "Ícones" recomenda pôr na raiz da aplicação.
    <LucideProvider size={16} strokeWidth={2.25}>
      <Story />
    </LucideProvider>
  );
};

const preview: Preview = {
  decorators: [withRoot],
  globalTypes: {
    theme: {
      description: 'Tema',
      toolbar: {
        title: 'Tema',
        icon: 'mirror',
        items: [
          { value: 'system', title: 'Sistema' },
          { value: 'light', title: 'Claro' },
          { value: 'dark', title: 'Escuro' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'system',
  },
  parameters: {
    layout: 'centered',
    docs: { container: ThemedDocsContainer },
    controls: { expanded: true },
    a11y: {
      // Violações de acessibilidade aparecem como erro no painel, não só como aviso.
      test: 'error',
    },
  },
};

export default preview;
