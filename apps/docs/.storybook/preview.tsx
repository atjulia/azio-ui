import type { Decorator, Preview } from '@storybook/react-vite';
// Mesmo CSS base que o pacote publica: ordem das camadas + tokens.
import '../../../packages/react/src/styles/base.css';
import './preview.css';

const withTheme: Decorator = (Story, context) => {
  const theme = context.globals['theme'] as string;
  if (theme === 'system') {
    delete document.documentElement.dataset['theme'];
  } else {
    document.documentElement.dataset['theme'] = theme;
  }
  return <Story />;
};

const preview: Preview = {
  decorators: [withTheme],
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
    controls: { expanded: true },
    a11y: {
      // Violações de acessibilidade aparecem como erro no painel, não só como aviso.
      test: 'error',
    },
  },
};

export default preview;
