/**
 * @konfiqo/react
 *
 * Accessible React components styled with design-token CSS variables (`--ds-*`).
 * Import `@konfiqo/react/styles.css` once, plus the tokens or a resolved theme.
 */
export { DesignSystemProvider } from './provider/design-system-provider.js';
export type { DesignSystemProviderProps } from './provider/design-system-provider.js';
export { useLocale, useMessages, usePortalContainer } from './internal/context.js';
export type { Locale, Messages } from './internal/messages.js';

export { Separator } from './components/separator/separator.js';
export type { SeparatorOrientation, SeparatorProps } from './components/separator/separator.js';
