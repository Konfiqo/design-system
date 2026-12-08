import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { legacyThemeVariables, type LegacyPalette, type LegacyTheme } from '../index.js';

const fixture = JSON.parse(
  await readFile(
    join(import.meta.dirname, '../../../tokens/test/fixtures/legacy-default.json'),
    'utf8',
  ),
) as { root: Record<string, string>; light: Record<string, string>; dark: Record<string, string> };

/** A legacy palette holding exactly the values backoffice's globals.css shows for one mode. */
const paletteOf = (vars: Record<string, string>): LegacyPalette => {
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

const defaultRow = (): LegacyTheme => ({
  lightColors: paletteOf(fixture.light),
  darkColors: paletteOf(fixture.dark),
  radius: 0.625,
});

/** Only the 19 required core colors: everything optional left out. */
const coreOnly = (palette: LegacyPalette): LegacyPalette => {
  const {
    background,
    foreground,
    card,
    cardForeground,
    primary,
    primaryForeground,
    secondary,
    secondaryForeground,
    muted,
    mutedForeground,
    accent,
    accentForeground,
    destructive,
    destructiveForeground,
    border,
    sidebar,
    sidebarForeground,
    sidebarPrimary,
    sidebarAccent,
  } = palette;
  return {
    background,
    foreground,
    card,
    cardForeground,
    primary,
    primaryForeground,
    secondary,
    secondaryForeground,
    muted,
    mutedForeground,
    accent,
    accentForeground,
    destructive,
    destructiveForeground,
    border,
    sidebar,
    sidebarForeground,
    sidebarPrimary,
    sidebarAccent,
  };
};

describe('legacyThemeVariables', () => {
  it('a row equal to the legacy default reproduces legacy-default.json in both modes', () => {
    for (const mode of ['light', 'dark'] as const) {
      expect(legacyThemeVariables(defaultRow(), mode)).toEqual({
        ...fixture.root,
        ...fixture[mode],
      });
    }
  });

  it('palette values override the defaults', () => {
    const row = defaultRow();
    row.lightColors.primary = '#123456';
    expect(legacyThemeVariables(row, 'light')['--primary']).toBe('#123456');
    expect(legacyThemeVariables(row, 'dark')['--primary']).toBe(fixture.dark['--primary']);
  });

  it('missing status, shadow and sidebar keys fall back to the per-mode defaults', () => {
    const row: LegacyTheme = {
      lightColors: coreOnly(paletteOf(fixture.light)),
      darkColors: coreOnly(paletteOf(fixture.dark)),
    };
    const light = legacyThemeVariables(row, 'light');
    const dark = legacyThemeVariables(row, 'dark');
    expect(light['--status-success-bg']).toBe('#dcfce7');
    expect(dark['--status-success-bg']).toBe('#052e16');
    expect(light['--shadow-card']).toBe(
      '0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04)',
    );
    expect(dark['--sidebar-border']).toBe('oklch(1 0 0 / 8%)');
    expect(light['--sidebar-ring']).toBe('oklch(0.55 0.15 265)');
    expect(light['--sidebar-primary-foreground']).toBe('oklch(0.985 0 0)');
  });

  it('sidebarAccentForeground falls back to sidebarForeground', () => {
    const row = defaultRow();
    delete row.lightColors.sidebarAccentForeground;
    row.lightColors.sidebarForeground = '#abcdef';
    expect(legacyThemeVariables(row, 'light')['--sidebar-accent-foreground']).toBe('#abcdef');
  });

  it('chart colors: two given → chart-1..2 from the row, the rest default; null → all default', () => {
    const row = defaultRow();
    row.lightColors.chartColors = ['#111111', '#222222'];
    const light = legacyThemeVariables(row, 'light');
    expect(light['--chart-1']).toBe('#111111');
    expect(light['--chart-2']).toBe('#222222');
    expect(light['--chart-3']).toBe(fixture.light['--chart-3']);
    row.lightColors.chartColors = null;
    expect(legacyThemeVariables(row, 'light')['--chart-1']).toBe(fixture.light['--chart-1']);
  });

  it('extra chart colors beyond the defaults are emitted too', () => {
    const row = defaultRow();
    row.lightColors.chartColors = Array.from({ length: 7 }, (_, i) => `#00000${String(i)}`);
    expect(legacyThemeVariables(row, 'light')['--chart-7']).toBe('#000006');
  });

  it('radius null → 0.625rem; radius 0.5 → 0.5rem', () => {
    const row = defaultRow();
    row.radius = null;
    expect(legacyThemeVariables(row, 'dark')['--radius']).toBe('0.625rem');
    row.radius = 0.5;
    expect(legacyThemeVariables(row, 'dark')['--radius']).toBe('0.5rem');
  });

  it('motion missing → motion defaults; given values win', () => {
    const row = defaultRow();
    expect(legacyThemeVariables(row, 'light')['--motion-easing']).toBe(
      'cubic-bezier(0.2, 0, 0, 1)',
    );
    row.motion = { motionDurationFast: '80ms', motionEasing: null };
    const light = legacyThemeVariables(row, 'light');
    expect(light['--motion-duration-fast']).toBe('80ms');
    expect(light['--motion-easing']).toBe('cubic-bezier(0.2, 0, 0, 1)');
  });
});
