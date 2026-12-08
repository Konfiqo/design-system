# @konfiqo/theme

Runtime theme documents for every Konfiqo surface: validation, resolution over presets, contrast
checks, CSS and native output. Platform-neutral, no runtime dependencies, ESM and CJS.

```js
import { PRESET_IDS, presetTokens } from '@konfiqo/theme'; // ESM
const { PRESET_IDS } = require('@konfiqo/theme'); // CommonJS (e.g. a NestJS API)
```

Preset data comes from `@konfiqo/tokens` and is embedded at build time
(`scripts/generate-data.ts` → `src/generated/data.ts`, stored as diffs against `default`).
