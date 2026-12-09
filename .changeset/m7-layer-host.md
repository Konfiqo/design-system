---
'@konfiqo/react': minor
---

`DesignSystemProvider` takes an optional `layerHost` (`LayerHost`: `acquire(): Promise<boolean>`,
`release(): void`). With one, Dialog, Sheet, Popover, Select, DropdownMenu, DatePicker and
DateRangePicker stay closed until `acquire()` resolves `true`; on `false` they stay closed and
report `onOpenChange(false)`. The provider keeps one hold for all its layers: nested layers open
at once, and `release()` is called once the last layer has closed and left the screen. Tooltips
do not ask. Without a `layerHost` nothing changes.
