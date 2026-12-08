# @konfiqo/token-engine

Validates W3C DTCG design-token sources and builds artifacts through Style Dictionary 5.

```sh
konfiqo-tokens validate --config tokens.config.json
konfiqo-tokens build --config tokens.config.json --out dist [--platform web|json|data] [--preset <id>]
```

Exit codes: `0` ok, `1` token issues, `2` usage error. Every issue prints as
`<file>: <token path>: <message>`, all at once:

```
…/src/semantic/dark.tokens.json: color.text.default: references missing token "color.neutral.999"
```

## What it checks

- Value shape per `$type` (color objects, dimension, duration, cubicBezier, fontFamily,
  fontWeight, number, shadow).
- Aliases: target exists, same `$type`, no cycles (reported as `a -> b -> a`).
- Layers (`base.shared → base[mode] → preset.shared → preset[mode]`): base layers define,
  preset layers only override existing paths and keep `$type`; no duplicate base definitions.
- Completeness: light and dark define the same paths.
- Compatibility map targets exist.
- No two token paths produce the same CSS variable (`brandPrimary` vs `brand.primary`).

## Outputs

`css/tokens.css`, `css/compat.css`, `index.js` + `index.d.ts` (platform `web`) and
`json/<preset>.json` (platform `json`) and `data/<preset>.json` (platform `data`: resolved DTCG values per token path, for runtime theme resolution). Values are formatted by fixed rules (see
`src/format.ts`); Style Dictionary names variables (`--<prefix>-<path>`) and renders the CSS
format. Output is byte-identical across builds.

## API

`loadConfig`, `validateAll`, `resolveTheme`, `buildArtifacts`, `loadTokenFile`,
`resolveAliases`, `validateValue`, `formatCssValue`, `TokenError` — see `src/index.ts`.
