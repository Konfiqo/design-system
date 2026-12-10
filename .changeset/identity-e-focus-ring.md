---
'@konfiqo/tokens': minor
'@konfiqo/theme': minor
'@konfiqo/react': minor
---

New `color.focus.solid` token: the solid focus ring components draw (2px, 2px offset), with
`color.focus.ring` as the soft halo outside it. It follows `color.action.accent`; `resolveTheme`
falls back to `color.action.primary`, then to ink (`color.text.default`), in a mode where the
accent is below 3:1 on the canvas or the card, so a pale brand colour never hides keyboard
focus. `checkContrast` reports the ring on canvas, card and glass at the 3:1 non-text threshold
(`ContrastResult.required` is 3 for those pairs; `NON_TEXT_RATIO` is exported).
