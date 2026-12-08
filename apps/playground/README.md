# apps/playground

Next.js (App Router) consumer of `@konfiqo/react`. `pnpm --filter @konfiqo/playground build`
prerenders the home page — a server component using `AppShell`, `PageHeader`, `Card`, `Stack`,
`Button`, with a client island (`Dialog`, `Select`, `DatePicker`) — and checks the static HTML
(`scripts/check-prerender.ts`).

Server components can render every component, but props that are functions (icons, event
handlers) cannot cross into a client component: put such usage in a `'use client'` module, as
`app/navigation.tsx` does for the sidebar.
