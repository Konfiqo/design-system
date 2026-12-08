/** Builds legacy theme rows from the legacy variable fixtures of @konfiqo/tokens (tests only). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { LegacyPalette, LegacyTheme } from '../src/index.js';

export interface LegacyVariables {
  root: Record<string, string>;
  light: Record<string, string>;
  dark: Record<string, string>;
}

export const legacyFixture = (file: string): unknown =>
  JSON.parse(readFileSync(join(import.meta.dirname, '../../tokens/test/fixtures', file), 'utf8'));

/** A legacy palette holding exactly the values backoffice's globals.css shows for one mode. */
export const paletteOf = (vars: Record<string, string>): LegacyPalette => {
  const v = (name: string) => vars[name] ?? '';
  return {
    background: v('--background'),
    foreground: v('--foreground'),
    card: v('--card'),
    cardForeground: v('--card-foreground'),
    primary: v('--primary'),
    primaryForeground: v('--primary-foreground'),
    secondary: v('--secondary'),
    secondaryForeground: v('--secondary-foreground'),
    muted: v('--muted'),
    mutedForeground: v('--muted-foreground'),
    accent: v('--accent'),
    accentForeground: v('--accent-foreground'),
    destructive: v('--destructive'),
    destructiveForeground: v('--destructive-foreground'),
    border: v('--border'),
    sidebar: v('--sidebar'),
    sidebarForeground: v('--sidebar-foreground'),
    sidebarPrimary: v('--sidebar-primary'),
    sidebarAccent: v('--sidebar-accent'),
    sidebarPrimaryForeground: v('--sidebar-primary-foreground'),
    sidebarAccentForeground: v('--sidebar-accent-foreground'),
    sidebarBorder: v('--sidebar-border'),
    sidebarRing: v('--sidebar-ring'),
    chartColors: [1, 2, 3, 4, 5].map((n) => v(`--chart-${String(n)}`)),
    statusSuccessBase: v('--status-success-base'),
    statusSuccessBg: v('--status-success-bg'),
    statusSuccessText: v('--status-success-text'),
    statusWarningBase: v('--status-warning-base'),
    statusWarningBg: v('--status-warning-bg'),
    statusWarningText: v('--status-warning-text'),
    statusErrorBase: v('--status-error-base'),
    statusErrorBg: v('--status-error-bg'),
    statusErrorText: v('--status-error-text'),
    statusInfoBase: v('--status-info-base'),
    statusInfoBg: v('--status-info-bg'),
    statusInfoText: v('--status-info-text'),
    statusNeutralBase: v('--status-neutral-base'),
    statusNeutralBg: v('--status-neutral-bg'),
    statusNeutralText: v('--status-neutral-text'),
    shadowCard: v('--shadow-card'),
    shadowElevated: v('--shadow-elevated'),
  };
};

/** The row a tenant has when it saved exactly these legacy variables. */
export const rowOf = (vars: LegacyVariables): LegacyTheme => ({
  lightColors: paletteOf({ ...vars.root, ...vars.light }),
  darkColors: paletteOf({ ...vars.root, ...vars.dark }),
  radius: Number.parseFloat(vars.root['--radius'] ?? '0.625'),
  motion: {
    motionDurationFast: vars.root['--motion-duration-fast'] ?? null,
    motionDurationBase: vars.root['--motion-duration-base'] ?? null,
    motionDurationSlow: vars.root['--motion-duration-slow'] ?? null,
    motionEasing: vars.root['--motion-easing'] ?? null,
    motionHoverLift: vars.root['--motion-hover-lift'] ?? null,
  },
  motionLevel: 'standard',
  fontFamily: 'Inter',
  fontFamilyMono: 'ui-monospace',
});

export type { LegacyPalette };
