'use client';
/* eslint-disable @typescript-eslint/no-deprecated -- implements (or tests) the deprecated @konfiqo/ui shims */

import {
  isValidElement,
  useId,
  useMemo,
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
} from 'react';
import styles from '../../generated/styles/field.js';
import { cx } from '../../internal/cx.js';
import { warnShim } from '../../internal/warn-deprecated.js';
import { FieldContext } from '../../internal/field-context.js';
import { Label } from '../label/label.js';

export interface FieldProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Visible label; the control's accessible name. */
  label: ReactNode;
  /** Help text, read after the label. */
  description?: ReactNode;
  /** Error text; marks the control invalid and is announced. */
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  /** One control: Input, Textarea, NativeSelect, Select, Checkbox… */
  children: ReactElement;
}

/**
 * @deprecated Field without `label` (a container for FieldLabel, the control, FieldDescription and
 * FieldMessage): use the `label`, `description` and `error` props. Removed in 2.0.0 (see COMPAT.md).
 */
export type LegacyFieldProps = ComponentPropsWithRef<'div'> & { label?: undefined };

/** Labels one form control and wires its description, error and required state. */
export function Field(props: FieldProps | LegacyFieldProps) {
  if (props.label === undefined) {
    warnShim('Field.children');
    const { className, ...rest } = props;
    return <div {...rest} className={cx(styles.root, className)} />;
  }
  return <LabelledField {...props} />;
}

function LabelledField({
  label,
  description,
  error,
  required = false,
  disabled = false,
  className,
  children,
  ...rest
}: FieldProps) {
  const generated = useId();
  const ownId =
    isValidElement<{ id?: unknown }>(children) && typeof children.props.id === 'string'
      ? children.props.id
      : undefined;
  const id = ownId ?? `${generated}-control`;
  const labelId = `${generated}-label`;
  const descriptionId = description ? `${generated}-description` : undefined;
  const errorId = error ? `${generated}-error` : undefined;
  const invalid = Boolean(error);
  const value = useMemo(
    () => ({
      id,
      labelId,
      describedBy: [descriptionId, errorId].filter(Boolean).join(' ') || undefined,
      invalid,
      required,
      disabled,
    }),
    [id, labelId, descriptionId, errorId, invalid, required, disabled],
  );
  return (
    <div {...rest} className={cx(styles.root, className)} data-invalid={invalid ? '' : undefined}>
      <Label id={labelId} htmlFor={id} required={required}>
        {label}
      </Label>
      {description ? (
        <p id={descriptionId} className={styles.description}>
          {description}
        </p>
      ) : null}
      <FieldContext.Provider value={value}>{children}</FieldContext.Provider>
      {error ? (
        <p id={errorId} role="alert" className={styles.error}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** @deprecated Use the Field `label` prop. Removed in 2.0.0 (see COMPAT.md). */
export function FieldLabel(props: ComponentPropsWithRef<'label'>) {
  warnShim('FieldLabel');
  return <Label {...props} />;
}

/** @deprecated Use the Field `description` prop. Removed in 2.0.0 (see COMPAT.md). */
export function FieldDescription({ className, ...rest }: ComponentPropsWithRef<'p'>) {
  warnShim('FieldDescription');
  return <p {...rest} className={cx(styles.description, className)} />;
}

/** @deprecated Use the Field `error` prop. Removed in 2.0.0 (see COMPAT.md). */
export function FieldMessage({ className, ...rest }: ComponentPropsWithRef<'p'>) {
  warnShim('FieldMessage');
  return <p role="alert" {...rest} className={cx(styles.error, className)} />;
}
