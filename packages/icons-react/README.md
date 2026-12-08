# @konfiqo/icons-react

Every [Lucide](https://lucide.dev) icon, plus `Icon`, which sizes any of them with the
`--ds-icon-size-*` tokens and is decorative (`aria-hidden`) unless it has a label.

```tsx
import { Icon, Trash2 } from '@konfiqo/icons-react';

<Icon icon={Trash2} size="sm" />            // decorative
<Icon icon={Trash2} label="Sil" />          // announced as an image named "Sil"
```

Icons are tree-shakable named exports. The local `Icon` shadows Lucide's own `Icon` export;
`LucideIcon` and `LucideProps` are re-exported for typing icon props.
