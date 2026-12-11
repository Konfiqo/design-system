---
'@konfiqo/react': minor
---

`LayerHost` takes an optional `onRevoke(listener)`. When the host takes the screen back on its own (a sandbox frame's close button), the open dialog, sheet, popover, select, menu or date picker closes through its `onOpenChange(false)`, and the provider releases nothing. The custom-code sandbox already passes a host with `onRevoke`.
