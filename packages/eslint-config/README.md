# @konfiqo/eslint-config

Private ESLint 9 flat configs. A package's `eslint.config.js`:

```js
import { base } from '@konfiqo/eslint-config/base';
export default base({ tsconfigRootDir: import.meta.dirname });
```

| Export           | For                                                     |
| ---------------- | ------------------------------------------------------- |
| `./base`         | Type-aware `strictTypeChecked`; no `any`; named exports |
| `./react`        | `base` + React, hooks, browser globals                  |
| `./react-native` | `base` + React, hooks; DOM globals forbidden            |

ESLint is pinned to 9.x because `eslint-plugin-react` does not yet support ESLint 10, and
TypeScript to 6.0.x because `typescript-eslint` supports `<6.1`.
