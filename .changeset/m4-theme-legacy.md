---
'@konfiqo/theme': minor
---

Converts themes stored before theme documents: `fromLegacyTheme` builds a document (closest preset, brand primary, allowlisted fonts, motion level, overrides) whose resolution reproduces the legacy variables, applying the preset contrast corrections only to values that still equal the old preset value; `compareLegacyConversion` and `legacyThemeVariables` verify it, and `applyLegacyEditToDocument` applies a pre-1.5 client's legacy edit onto an existing document, writing only what changed.
