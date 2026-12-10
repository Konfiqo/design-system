---
'@konfiqo/react': patch
---

A sidebar that starts collapsed (a persisted preference, `collapsed` or `defaultCollapsed`) is painted at the rail width from the first frame instead of animating there from full width on every load. The sidebar sets its own width and the `AppShell` column follows it.
