import type { Decorator, Preview } from '@storybook/react-vite';
import { useEffect, type ReactNode } from 'react';
import { DesignSystemProvider } from '@konfiqo/react';
import { PRESET_LIST, presetTokens, toCss } from '@konfiqo/theme';
import '@konfiqo/tokens/css/tokens.css';
import '@konfiqo/react/styles.css';

interface FrameProps {
  preset: string;
  mode: 'light' | 'dark';
  locale: 'tr' | 'en';
  children: ReactNode;
}

/** Applies the toolbar's preset (resolved by @konfiqo/theme) and mode to the preview document. */
function ThemeFrame({ preset, mode, locale, children }: FrameProps) {
  useEffect(() => {
    let style = document.getElementById('ds-preview-theme');
    if (!style) {
      style = document.createElement('style');
      style.id = 'ds-preview-theme';
      document.head.append(style);
    }
    style.textContent = toCss(presetTokens(preset));
    document.documentElement.classList.toggle('dark', mode === 'dark');
    // Uppercase labels need the document language (Turkish dotted capital İ).
    document.documentElement.lang = locale;
    document.body.style.background = 'var(--ds-color-surface-canvas)';
    document.body.style.color = 'var(--ds-color-text-default)';
    document.body.style.fontFamily = 'var(--ds-font-family-sans)';
  }, [preset, mode, locale]);
  return <DesignSystemProvider locale={locale}>{children}</DesignSystemProvider>;
}

const withTheme: Decorator = (Story, context) => (
  <ThemeFrame
    preset={context.globals['preset'] as string}
    mode={context.globals['mode'] as 'light' | 'dark'}
    locale={context.globals['locale'] as 'tr' | 'en'}
  >
    <Story />
  </ThemeFrame>
);

const preview: Preview = {
  decorators: [withTheme],
  initialGlobals: { preset: 'default', mode: 'light', locale: 'tr' },
  globalTypes: {
    preset: {
      description: 'Theme preset',
      toolbar: {
        icon: 'paintbrush',
        items: PRESET_LIST.map((p) => ({ value: p.id, title: p.name })),
        dynamicTitle: true,
      },
    },
    mode: {
      description: 'Color mode',
      toolbar: {
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
    locale: {
      description: 'Locale',
      toolbar: {
        icon: 'globe',
        items: [
          { value: 'tr', title: 'Türkçe' },
          { value: 'en', title: 'English' },
        ],
        dynamicTitle: true,
      },
    },
  },
};
export default preview;
