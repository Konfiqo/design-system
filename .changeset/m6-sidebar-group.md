---
'@konfiqo/react': minor
'@konfiqo/foundations': minor
---

`SidebarGroup`: a collapsible group of sidebar items, nestable to any depth, with an active-trail
mark. In a collapsed sidebar a top-level group opens its items in a flyout, where nested groups
are titled sections. Nested items and nested group triggers carry their full label as a title. `AppShell`'s `topBar` is now
optional; without it the top-bar height variable is 0.
