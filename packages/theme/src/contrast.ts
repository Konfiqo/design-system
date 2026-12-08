import { composite, contrastRatio } from './color/contrast.js';
import { MODES, type Mode, type ThemeTokens } from './types.js';
import type { ColorValue } from './value/parse.js';

/** WCAG 2.x AA for body text. */
export const BODY_TEXT_RATIO = 4.5;

/** Text/surface pairs the semantic layer defines; each is checked in both modes. */
export const CONTRAST_PAIRS: readonly { readonly text: string; readonly surface: string }[] = [
  { text: 'color.text.default', surface: 'color.surface.canvas' },
  { text: 'color.text.on-card', surface: 'color.surface.card' },
  { text: 'color.text.on-popover', surface: 'color.surface.popover' },
  { text: 'color.text.muted', surface: 'color.surface.canvas' },
  { text: 'color.text.muted', surface: 'color.surface.muted' },
  { text: 'color.action.on-primary', surface: 'color.action.primary' },
  { text: 'color.action.on-secondary', surface: 'color.action.secondary' },
  { text: 'color.action.on-destructive', surface: 'color.action.destructive' },
  { text: 'color.action.on-warning', surface: 'color.action.warning' },
  { text: 'color.text.on-accent', surface: 'color.surface.accent' },
  { text: 'sidebar.foreground', surface: 'sidebar.background' },
  { text: 'sidebar.on-accent', surface: 'sidebar.accent' },
  { text: 'sidebar.on-primary', surface: 'sidebar.primary' },
  ...['success', 'warning', 'error', 'info', 'neutral'].map((role) => ({
    text: `color.status.${role}.text`,
    surface: `color.status.${role}.bg`,
  })),
];

const WHITE: ColorValue = { colorSpace: 'srgb', components: [1, 1, 1] };
const BLACK: ColorValue = { colorSpace: 'srgb', components: [0, 0, 0] };
const asColor = (c: { r: number; g: number; b: number }): ColorValue => ({
  colorSpace: 'srgb',
  components: [c.r, c.g, c.b],
});

export interface ContrastResult {
  readonly mode: Mode;
  readonly text: string;
  readonly surface: string;
  /** Rounded to 2 decimals for display; `pass` uses the exact ratio. */
  readonly ratio: number;
  readonly required: number;
  readonly pass: boolean;
}

/** Contrast of every pair in both modes. Pairs whose tokens are missing are skipped. */
export function checkContrast(theme: ThemeTokens): ContrastResult[] {
  const results: ContrastResult[] = [];
  for (const mode of MODES) {
    // Translucent surfaces sit on the mode's canvas, which itself sits on white or black.
    const page = mode === 'light' ? WHITE : BLACK;
    const canvas = theme[mode]['color.surface.canvas']?.value as ColorValue | undefined;
    const flatCanvas: ColorValue = canvas ? asColor(composite(canvas, page)) : page;
    for (const { text, surface } of CONTRAST_PAIRS) {
      const fg = theme[mode][text]?.value as ColorValue | undefined;
      const bg = theme[mode][surface]?.value as ColorValue | undefined;
      if (!fg || !bg) continue;
      const raw = contrastRatio(fg, bg, surface === 'color.surface.canvas' ? page : flatCanvas);
      results.push({
        mode,
        text,
        surface,
        ratio: Math.round(raw * 100) / 100,
        required: BODY_TEXT_RATIO,
        // WCAG thresholds are not rounded: 4.4995 fails.
        pass: raw >= BODY_TEXT_RATIO,
      });
    }
  }
  return results;
}

const key = (r: ContrastResult): string => `${r.mode}|${r.text}|${r.surface}`;

/**
 * Failures in `after` that `before` did not have. Saving is blocked only on these: failures a
 * theme already had are grandfathered. For a new theme, `before` is its preset's report, so
 * choosing a preset alone never blocks.
 */
export function newContrastFailures(
  before: readonly ContrastResult[],
  after: readonly ContrastResult[],
): ContrastResult[] {
  const failedBefore = new Set(before.filter((r) => !r.pass).map(key));
  return after.filter((r) => !r.pass && !failedBefore.has(key(r)));
}
