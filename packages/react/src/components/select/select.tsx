'use client';

import type { ComponentPropsWithRef } from 'react';
import { Select as SelectPrimitive } from 'radix-ui';
import type { PropValues, selectContract } from '@konfiqo/foundations';
import { Check, ChevronDown, Icon } from '@konfiqo/icons-react';
import styles from '../../generated/styles/select.js';
import { usePortalContainer } from '../../internal/context.js';
import { cx } from '../../internal/cx.js';
import { useFieldControl } from '../../internal/field-context.js';
import { useGatedOpen } from '../../internal/layer-gate.js';
import type { SelectOption } from '../native-select/native-select.js';

export type SelectSize = PropValues<typeof selectContract, 'size'>;

export interface SelectGroup {
  label: string;
  options: readonly SelectOption[];
}

type RootProps = Pick<
  SelectPrimitive.SelectProps,
  | 'value'
  | 'defaultValue'
  | 'onValueChange'
  | 'open'
  | 'defaultOpen'
  | 'onOpenChange'
  | 'name'
  | 'required'
  | 'disabled'
>;

export interface SelectProps
  extends
    RootProps,
    Omit<ComponentPropsWithRef<'button'>, keyof RootProps | 'children' | 'defaultValue' | 'value'> {
  options?: readonly SelectOption[];
  /** Grouped items, instead of `options`. */
  groups?: readonly SelectGroup[];
  placeholder?: string;
  size?: SelectSize;
  invalid?: boolean;
}

function Items({ options }: { options: readonly SelectOption[] }) {
  return options.map((o) => (
    <SelectPrimitive.Item
      key={o.value}
      value={o.value}
      disabled={o.disabled}
      className={styles.item}
    >
      <SelectPrimitive.ItemText>{o.label}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator>
        <Icon icon={Check} size="sm" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  ));
}

/** Pick one option from a styled list, with keyboard and typeahead. */
export function Select({
  options = [],
  groups,
  placeholder,
  size = 'md',
  invalid,
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  name,
  required,
  disabled,
  id,
  className,
  'aria-describedby': describedBy,
  ...triggerProps
}: SelectProps) {
  const container = usePortalContainer();
  const control = useFieldControl({
    id,
    invalid,
    required,
    disabled,
    'aria-describedby': describedBy,
  });
  const openState = useGatedOpen({ open, defaultOpen, onOpenChange });
  const root = { value, defaultValue, onValueChange, name };
  const defined = Object.fromEntries(
    Object.entries(root).filter(([, v]) => v !== undefined),
  ) as RootProps;
  // Radix Select has no exit animation: its content leaves as soon as it closes, so the open
  // request alone keeps the hold (no LayerPresence; closed content still renders off-screen).
  return (
    <SelectPrimitive.Root
      {...defined}
      {...openState}
      required={control.required ?? false}
      disabled={control.disabled ?? false}
    >
      <SelectPrimitive.Trigger
        {...triggerProps}
        id={control.id}
        aria-invalid={control['aria-invalid']}
        aria-describedby={control['aria-describedby']}
        data-size={size}
        className={cx(styles.trigger, className)}
      >
        <span className={styles.value}>
          <SelectPrimitive.Value placeholder={placeholder} />
        </span>
        <SelectPrimitive.Icon className={styles.chevron}>
          <Icon icon={ChevronDown} size="sm" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal container={container}>
        <SelectPrimitive.Content position="popper" sideOffset={4} className={styles.content}>
          <SelectPrimitive.Viewport className={styles.viewport}>
            {groups ? (
              groups.map((g) => (
                <SelectPrimitive.Group key={g.label}>
                  <SelectPrimitive.Label className={styles.groupLabel}>
                    {g.label}
                  </SelectPrimitive.Label>
                  <Items options={g.options} />
                </SelectPrimitive.Group>
              ))
            ) : (
              <Items options={options} />
            )}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
