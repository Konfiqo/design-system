# Changesets

Every change to a publishable package (`@konfiqo/tokens`, `theme`, `foundations`,
`icons-react`, `react`) needs a changeset:

```sh
pnpm changeset
```

Packages are versioned independently and published publicly on npmjs. Nothing is published
without an explicit release decision — see `ARCHITECTURE.md` §9.
