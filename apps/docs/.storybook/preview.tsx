import type { Decorator, Preview } from '@storybook/react-vite';
import { LucideProvider } from 'lucide-react';
// Same base CSS that the package publishes: layer order + tokens.
import '../../../packages/react/src/styles/base.css';
import './preview.css';
import { applyTheme, ThemedDocsContainer } from './ThemedDocsContainer.tsx';

const withRoot: Decorator = (Story, context) => {
  applyTheme(context.globals['theme'] as string);
  return (
    // What the "Ícones" page recommends putting at the root of the application.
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
      // Accessibility violations show up as errors in the panel, not just as warnings.
      test: 'error',
    },
  },
};

export default preview;
