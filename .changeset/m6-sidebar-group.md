---
'@konfiqo/react': minor
'@konfiqo/foundations': minor
---

`SidebarGroup`: a collapsible group of sidebar items, nestable to any depth. An expanded group
that holds the current page is marked as the trail (`data-trail`), lighter than the page itself;
in the collapsed icon strip it keeps the strong mark. In a collapsed sidebar a top-level group opens its items in a flyout, where nested groups
are titled sections. Nested items and nested group triggers carry their full label as a title. `AppShell`'s `topBar` is now
optional; without it the top-bar height variable is 0. `useIsMobile` is exported: the shell's own
breakpoint, for apps that render around the shell.
