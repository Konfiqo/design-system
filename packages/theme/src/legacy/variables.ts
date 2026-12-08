import { LEGACY_DEFAULT } from '../generated/data.js';
import type { Mode } from '../types.js';
import type { LegacyMotionKey, LegacyPalette, LegacyTheme } from './types.js';

/*
 * A port of the backoffice's theme injection (palette → `<style id="tenant-theme">`), so a stored
 * legacy theme can be compared with what its document resolves to. Constants are copied verbatim
 * from the files named in each `source:` line and must not be "improved": they define what
 * tenants see today.
 */

// source: tenant/backoffice/src/lib/theme/palette-to-css.ts (CORE_COLOR_KEYS)
const CORE_COLOR_KEYS = [
  'background',
  'foreground',
  'card',
  'cardForeground',
  'primary',
  'primaryForeground',
  'secondary',
  'secondaryForeground',
  'muted',
  'mutedForeground',
  'accent',
  'accentForeground',
  'destructive',
  'destructiveForeground',
  'border',
  'sidebar',
  'sidebarForeground',
  'sidebarPrimary',
  'sidebarAccent',
] as const satisfies readonly (keyof LegacyPalette)[];

// source: tenant/backoffice/src/lib/theme/sidebar-token-defaults.ts
const SIDEBAR_OPTIONAL_KEYS = [
  'sidebarPrimaryForeground',
  'sidebarAccentForeground',
  'sidebarBorder',
  'sidebarRing',
] as const;
type StaticSidebarKey = 'sidebarPrimaryForeground' | 'sidebarBorder' | 'sidebarRing';
const SIDEBAR_DEFAULTS: Record<Mode, Record<StaticSidebarKey, string>> = {
  light: {
    sidebarPrimaryForeground: 'oklch(0.985 0 0)',
    sidebarBorder: 'oklch(0.92 0.005 270)',
    sidebarRing: 'oklch(0.55 0.15 265)',
  },
  dark: {
    sidebarPrimaryForeground: 'oklch(0.985 0 0)',
    sidebarBorder: 'oklch(1 0 0 / 8%)',
    sidebarRing: 'oklch(0.6 0.15 265)',
  },
};

// source: tenant/backoffice/src/lib/theme/theme-token-defaults.ts
const STATUS_ROLES = ['success', 'warning', 'error', 'info', 'neutral'] as const;
const STATUS_SLOTS = ['base', 'bg', 'text'] as const;
const STATUS_DEFAULTS: Record<Mode, Record<string, string>> = {
  light: {
    statusSuccessBase: '#16a34a',
    statusSuccessBg: '#dcfce7',
    statusSuccessText: '#166534',
    statusWarningBase: '#d97706',
    statusWarningBg: '#fef3c7',
    statusWarningText: '#92400e',
    statusErrorBase: '#dc2626',
    statusErrorBg: '#fee2e2',
    statusErrorText: '#991b1b',
    statusInfoBase: '#2563eb',
    statusInfoBg: '#dbeafe',
    statusInfoText: '#1e40af',
    statusNeutralBase: '#737373',
    statusNeutralBg: '#f4f4f5',
    statusNeutralText: '#3f3f46',
  },
  dark: {
    statusSuccessBase: '#4ade80',
    statusSuccessBg: '#052e16',
    statusSuccessText: '#86efac',
    statusWarningBase: '#fbbf24',
    statusWarningBg: '#451a03',
    statusWarningText: '#fcd34d',
    statusErrorBase: '#f87171',
    statusErrorBg: '#450a0a',
    statusErrorText: '#fca5a5',
    statusInfoBase: '#60a5fa',
    statusInfoBg: '#172554',
    statusInfoText: '#93c5fd',
    statusNeutralBase: '#a1a1aa',
    statusNeutralBg: '#27272a',
    statusNeutralText: '#d4d4d8',
  },
};
const SHADOW_KEYS = ['shadowCard', 'shadowElevated'] as const;
const SHADOW_DEFAULTS: Record<Mode, Record<(typeof SHADOW_KEYS)[number], string>> = {
  light: {
    shadowCard: '0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04)',
    shadowElevated: '0 4px 16px -4px rgba(0, 0, 0, 0.12), 0 2px 6px rgba(0, 0, 0, 0.06)',
  },
  dark: {
    shadowCard: '0 0 0 1px rgba(255, 255, 255, 0.06), 0 1px 3px rgba(0, 0, 0, 0.5)',
    shadowElevated: '0 0 0 1px rgba(255, 255, 255, 0.08), 0 8px 24px -6px rgba(0, 0, 0, 0.7)',
  },
};

// source: tenant/backoffice/src/lib/theme/motion-token-defaults.ts
const MOTION_DEFAULTS: Record<LegacyMotionKey, string> = {
  motionDurationFast: '120ms',
  motionDurationBase: '200ms',
  motionDurationSlow: '320ms',
  motionEasing: 'cubic-bezier(0.2, 0, 0, 1)',
  motionHoverLift: '-2px',
};

// source: tenant/backoffice/src/lib/theme/palette-to-css.ts (buildThemeCss)
const DEFAULT_RADIUS = 0.625;

const kebab = (key: string): string => `--${key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`;
const capitalize = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Every legacy CSS variable as the backoffice shows `theme` in `mode`: globals.css defaults,
 * overlaid with what the tenant-theme style element writes (both `:root` and that mode's block).
 */
export function legacyThemeVariables(theme: LegacyTheme, mode: Mode): Record<string, string> {
  const vars: Record<string, string> = { ...LEGACY_DEFAULT.root, ...LEGACY_DEFAULT[mode] };
  const palette = mode === 'dark' ? theme.darkColors : theme.lightColors;

  vars['--radius'] = `${String(theme.radius ?? DEFAULT_RADIUS)}rem`;
  for (const [key, fallback] of Object.entries(MOTION_DEFAULTS)) {
    vars[kebab(key)] = theme.motion?.[key as LegacyMotionKey] ?? fallback;
  }

  for (const key of CORE_COLOR_KEYS) vars[kebab(key)] = palette[key];

  for (const key of SIDEBAR_OPTIONAL_KEYS) {
    const value = palette[key];
    // Truthy, not nullish: the backoffice treats an empty string as unset here.
    if (value) {
      vars[kebab(key)] = value;
    } else {
      vars[kebab(key)] =
        key === 'sidebarAccentForeground' ? palette.sidebarForeground : SIDEBAR_DEFAULTS[mode][key];
    }
  }

  (palette.chartColors ?? []).forEach((color, i) => {
    vars[`--chart-${String(i + 1)}`] = color;
  });

  for (const role of STATUS_ROLES) {
    for (const slot of STATUS_SLOTS) {
      const key = `status${capitalize(role)}${capitalize(slot)}` as keyof LegacyPalette;
      const value = palette[key] as string | null | undefined;
      vars[`--status-${role}-${slot}`] = value ?? STATUS_DEFAULTS[mode][key] ?? '';
    }
  }

  for (const key of SHADOW_KEYS) vars[kebab(key)] = palette[key] ?? SHADOW_DEFAULTS[mode][key];

  return vars;
}
