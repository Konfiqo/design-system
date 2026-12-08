/** Body fonts offered by theme settings (Google Fonts families). */
export const SANS_FONTS = [
  'Inter',
  'Roboto',
  'Open Sans',
  'Lato',
  'Poppins',
  'Montserrat',
  'Source Sans 3',
  'Nunito',
  'Work Sans',
  'DM Sans',
  'IBM Plex Sans',
  'Manrope',
] as const;
export type SansFont = (typeof SANS_FONTS)[number];

/** Monospace fonts offered by theme settings. */
export const MONO_FONTS = [
  'JetBrains Mono',
  'Fira Code',
  'IBM Plex Mono',
  'Source Code Pro',
  'Roboto Mono',
] as const;
export type MonoFont = (typeof MONO_FONTS)[number];
