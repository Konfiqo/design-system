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

export { Stack } from './components/stack/stack.js';
export type {
  StackAlign,
  StackDirection,
  StackElement,
  StackGap,
  StackJustify,
  StackProps,
} from './components/stack/stack.js';
export { Grid } from './components/grid/grid.js';
export type { GridColumns, GridGap, GridMinItemWidth, GridProps } from './components/grid/grid.js';
export { VisuallyHidden } from './components/visually-hidden/visually-hidden.js';
export type { VisuallyHiddenProps } from './components/visually-hidden/visually-hidden.js';
export { Heading } from './components/heading/heading.js';
export type { HeadingLevel, HeadingProps, HeadingSize } from './components/heading/heading.js';
export { Text } from './components/text/text.js';
export type {
  TextElement,
  TextProps,
  TextSize,
  TextTone,
  TextWeight,
} from './components/text/text.js';
export { Link } from './components/link/link.js';
export type { LinkProps } from './components/link/link.js';
