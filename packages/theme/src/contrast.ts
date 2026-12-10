import { composite, contrastRatio } from './color/contrast.js';
import { MODES, type Mode, type ThemeTokens, type TokenMap } from './types.js';
import type { ColorValue } from './value/parse.js';

/** WCAG 2.x AA for body text. */
export const BODY_TEXT_RATIO = 4.5;
/** WCAG 2.x 1.4.11 for non-text indicators (the solid focus ring). */
export const NON_TEXT_RATIO = 3;

/** Text/surface pairs the semantic layer defines; each is checked in both modes. */
export const CONTRAST_PAIRS: readonly {
  readonly text: string;
  readonly surface: string;
  /** Required ratio; body text (4.5) unless set. */
  readonly required?: number;
}[] = [
  { text: 'color.text.default', surface: 'color.surface.canvas' },
  { text: 'color.text.on-card', surface: 'color.surface.card' },
  { text: 'color.text.on-popover', surface: 'color.surface.popover' },
  { text: 'color.text.muted', surface: 'color.surface.canvas' },
  { text: 'color.text.muted', surface: 'color.surface.muted' },
  { text: 'color.text.muted', surface: 'color.surface.card' },
  { text: 'color.text.secondary', surface: 'color.surface.canvas' },
  { text: 'color.text.secondary', surface: 'color.surface.card' },
  // Glass sits over the canvas (and the ambient fields, checked below).
  { text: 'color.text.default', surface: 'color.surface.glass' },
  { text: 'color.text.default', surface: 'color.surface.glass-strong' },
  { text: 'color.text.muted', surface: 'color.surface.glass-strong' },
  // Page headers sit directly on the ambient canvas: each field at its opacity over the canvas.
  { text: 'color.text.default', surface: 'color.ambient.1' },
  { text: 'color.text.muted', surface: 'color.ambient.1' },
  { text: 'color.text.default', surface: 'color.ambient.2' },
  { text: 'color.text.muted', surface: 'color.ambient.2' },
  { text: 'color.action.on-primary', surface: 'color.action.primary' },
  { text: 'color.action.on-secondary', surface: 'color.action.secondary' },
  { text: 'color.action.on-destructive', surface: 'color.action.destructive' },
  { text: 'color.action.on-warning', surface: 'color.action.warning' },
  { text: 'color.action.on-accent', surface: 'color.action.accent' },
  { text: 'color.text.on-accent', surface: 'color.surface.accent' },
  { text: 'sidebar.foreground', surface: 'sidebar.background' },
  { text: 'sidebar.on-accent', surface: 'sidebar.accent' },
  { text: 'sidebar.on-primary', surface: 'sidebar.primary' },
  // The solid focus ring is a non-text indicator: 3:1 on what it is drawn over.
  { text: 'color.focus.solid', surface: 'color.surface.canvas', required: NON_TEXT_RATIO },
  { text: 'color.focus.solid', surface: 'color.surface.card', required: NON_TEXT_RATIO },
  { text: 'color.focus.solid', surface: 'color.surface.glass', required: NON_TEXT_RATIO },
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

/** Opacity the ambient fields are drawn at when a theme has no `ambient.opacity`. */
const AMBIENT_OPACITY = 0.8;

/**
 * Contrast of `text` over `surface` as rendered: translucent surfaces sit on the mode's canvas,
 * which itself sits on white (light) or black (dark); ambient fields are drawn at
 * `ambient.opacity`. Undefined when a token is missing.
 */
export function pairContrast(
  tokens: TokenMap,
  mode: Mode,
  text: string,
  surface: string,
): number | undefined {
  const page = mode === 'light' ? WHITE : BLACK;
  const canvas = tokens['color.surface.canvas']?.value as ColorValue | undefined;
  const flatCanvas: ColorValue = canvas ? asColor(composite(canvas, page)) : page;
  const fg = tokens[text]?.value as ColorValue | undefined;
  let bg = tokens[surface]?.value as ColorValue | undefined;
  if (!fg || !bg) return undefined;
  if (surface.startsWith('color.ambient.')) {
    const opacity = (tokens['ambient.opacity']?.value as number | undefined) ?? AMBIENT_OPACITY;
    bg = { ...bg, alpha: (bg.alpha ?? 1) * opacity };
  }
  return contrastRatio(fg, bg, surface === 'color.surface.canvas' ? page : flatCanvas);
}

/** Contrast of every pair in both modes. Pairs whose tokens are missing are skipped. */
export function checkContrast(theme: ThemeTokens): ContrastResult[] {
  const results: ContrastResult[] = [];
  for (const mode of MODES) {
    const tokens = { ...theme.shared, ...theme[mode] };
    for (const { text, surface, required = BODY_TEXT_RATIO } of CONTRAST_PAIRS) {
      const raw = pairContrast(tokens, mode, text, surface);
      if (raw === undefined) continue;
      results.push({
        mode,
        text,
        surface,
        ratio: Math.round(raw * 100) / 100,
        required,
        // WCAG thresholds are not rounded: 4.4995 fails.
        pass: raw >= required,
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
