# @konfiqo/typescript-config

Private, shared `tsconfig` presets. Every package extends exactly one:

| Preset                      | For                                            |
| --------------------------- | ---------------------------------------------- |
| `base.json`                 | Strict compiler rules only (root, tooling)     |
| `library.json`              | Platform-neutral ESM libraries (`dist/`, d.ts) |
| `node.json`                 | Node libraries / CLIs (`token-engine`)         |
| `react-library.json`        | React DOM packages (`react`, `icons-react`)    |
| `react-native-library.json` | React Native packages (no DOM types)           |

`${configDir}` makes `outDir`, `rootDir` and `include` resolve relative to the extending
package, so a package's `tsconfig.json` is a single `extends` line.

Strictness beyond `strict`: `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
`noPropertyAccessFromIndexSignature`, `verbatimModuleSyntax`, unused locals/parameters.
