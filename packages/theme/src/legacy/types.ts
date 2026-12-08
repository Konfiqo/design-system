/**
 * The theme shape stored before theme documents (one column per CSS variable), as the API's
 * `tenant_themes` rows and the backoffice's `TenantTheme` carry it. Kept to convert those rows.
 */
export interface LegacyPalette {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  sidebar: string;
  sidebarForeground: string;
  sidebarPrimary: string;
  sidebarAccent: string;
  sidebarPrimaryForeground?: string | null;
  sidebarAccentForeground?: string | null;
  sidebarBorder?: string | null;
  sidebarRing?: string | null;
  statusSuccessBase?: string | null;
  statusSuccessBg?: string | null;
  statusSuccessText?: string | null;
  statusWarningBase?: string | null;
  statusWarningBg?: string | null;
  statusWarningText?: string | null;
  statusErrorBase?: string | null;
  statusErrorBg?: string | null;
  statusErrorText?: string | null;
  statusInfoBase?: string | null;
  statusInfoBg?: string | null;
  statusInfoText?: string | null;
  statusNeutralBase?: string | null;
  statusNeutralBg?: string | null;
  statusNeutralText?: string | null;
  shadowCard?: string | null;
  shadowElevated?: string | null;
  chartColors?: readonly string[] | null;
}

export type LegacyMotionKey =
  | 'motionDurationFast'
  | 'motionDurationBase'
  | 'motionDurationSlow'
  | 'motionEasing'
  | 'motionHoverLift';

export interface LegacyTheme {
  lightColors: LegacyPalette;
  darkColors: LegacyPalette;
  fontFamily?: string | null;
  fontFamilyMono?: string | null;
  /** Border radius in rem. */
  radius?: number | null;
  motion?: Partial<Record<LegacyMotionKey, string | null>> | null;
  motionLevel?: string | null;
}
