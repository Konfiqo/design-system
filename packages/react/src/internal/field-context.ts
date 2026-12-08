'use client';

import { createContext, useContext } from 'react';

export interface FieldContextValue {
  readonly id: string;
  /** Id of the Field's label, for controls labelled by reference (radio groups). */
  readonly labelId: string;
  readonly describedBy: string | undefined;
  readonly invalid: boolean;
  readonly required: boolean;
  readonly disabled: boolean;
}

export const FieldContext = createContext<FieldContextValue | null>(null);

export interface FieldControlInput {
  id?: string | undefined;
  'aria-describedby'?: string | undefined;
  invalid?: boolean | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
}

export interface FieldControlProps {
  id: string | undefined;
  labelId: string | undefined;
  'aria-describedby': string | undefined;
  'aria-invalid': true | undefined;
  required: boolean | undefined;
  disabled: boolean | undefined;
  invalid: boolean;
}

/** Merges a control's own props with the surrounding Field (own props win). */
export function useFieldControl(own: FieldControlInput): FieldControlProps {
  const field = useContext(FieldContext);
  const invalid = own.invalid ?? field?.invalid ?? false;
  const describedBy = [field?.describedBy, own['aria-describedby']].filter(Boolean).join(' ');
  return {
    id: own.id ?? field?.id,
    labelId: field?.labelId,
    'aria-describedby': describedBy || undefined,
    'aria-invalid': invalid ? true : undefined,
    required: own.required ?? field?.required,
    disabled: own.disabled ?? field?.disabled,
    invalid,
  };
}
