# @konfiqo/foundations

Platform-independent foundations shared by the web and native component libraries: scales
(`CONTROL_SIZES`, `SPACE_STEPS`), semantic `TONES`, and the component contracts.

A contract names a component, its parts and every prop with its allowed values and default:

```ts
import { buttonContract, CONTRACTS, type PropValues } from '@konfiqo/foundations';

type ButtonVariant = PropValues<typeof buttonContract, 'variant'>;
```

`CONTRACTS` lists all of them. `@konfiqo/react` derives its prop types from these contracts, and
its tests fail when an exported component has no contract, a contract has no component or story,
or the manifest disagrees. No runtime dependencies.
