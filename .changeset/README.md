# Changesets

Every change to a publishable package (`@konfiqo/tokens`, `theme`, `foundations`,
`icons-react`, `react`) needs a changeset:

```sh
pnpm changeset
```

The five publishable packages share one fixed version (changesets `fixed` group): any change
to one releases all five at the same number, and their internal dependencies are pinned to that
exact version. The other packages are private and never published; never put a private and a
public package in the same changeset. The five are published publicly on npmjs. Nothing is published
without an explicit release decision — see `ARCHITECTURE.md` §9.
