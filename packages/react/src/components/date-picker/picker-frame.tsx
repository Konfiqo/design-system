'use client';

import { useCallback, useId, useRef, type ComponentPropsWithRef, type ReactNode } from 'react';
import type { ControlSize } from '@konfiqo/foundations';
import { Calendar as CalendarIcon, Icon, X } from '@konfiqo/icons-react';
import styles from '../../generated/styles/date-picker.js';
import { useMessages } from '../../internal/context.js';
import { cx } from '../../internal/cx.js';
import { useFieldControl } from '../../internal/field-context.js';
import { IconButton } from '../icon-button/icon-button.js';
import { Popover, PopoverContent, PopoverTrigger } from '../popover/popover.js';
import { VisuallyHidden } from '../visually-hidden/visually-hidden.js';

/** Props shared by DatePicker and DateRangePicker (besides value handling). */
export interface PickerProps extends Omit<
  ComponentPropsWithRef<'button'>,
  'value' | 'defaultValue' | 'onChange' | 'children'
> {
  /** Earliest selectable date (YYYY-MM-DD). */
  min?: string;
  /** Latest selectable date (YYYY-MM-DD). */
  max?: string;
  /** Return true for ISO dates that cannot be picked. */
  disabledDates?: (iso: string) => boolean;
  /** Shown while empty. Default: the locale's "select a date". */
  placeholder?: string;
  /** Show a clear button when a value is set. Default true. */
  clearable?: boolean;
  size?: ControlSize;
  invalid?: boolean;
  /** Marks the field required (aria-required). */
  required?: boolean;
}

interface PickerFrameProps extends Omit<PickerProps, 'min' | 'max' | 'disabledDates'> {
  /** Formatted value, or null to show the placeholder. */
  display: string | null;
  onClear: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The calendar. */
  calendar: ReactNode;
}

/**
 * Trigger (named by its Field or aria-label, the value as its description), a clear button and the
 * popover holding the calendar.
 */
export function PickerFrame({
  display,
  onClear,
  open,
  onOpenChange,
  calendar,
  placeholder,
  clearable = true,
  size = 'md',
  invalid,
  required,
  disabled,
  id,
  className,
  style,
  'aria-describedby': describedBy,
  ref,
  ...triggerProps
}: PickerFrameProps) {
  const messages = useMessages();
  const valueId = useId();
  // aria-required is not allowed on a button, so required-ness goes into the description.
  const requiredId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  // The frame needs the button (to refocus it after clearing) and so may the caller (forms).
  const setTrigger = useCallback(
    (node: HTMLButtonElement | null) => {
      triggerRef.current = node;
      if (typeof ref === 'function') return ref(node);
      if (ref) ref.current = node;
      return undefined;
    },
    [ref],
  );
  const control = useFieldControl({
    id,
    invalid,
    required,
    disabled,
    'aria-describedby': describedBy,
  });
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <div
        className={cx(styles.root, className)}
        style={style}
        data-size={size}
        data-invalid={control.invalid ? '' : undefined}
        data-disabled={control.disabled ? '' : undefined}
      >
        <PopoverTrigger asChild>
          <button
            type="button"
            {...triggerProps}
            ref={setTrigger}
            id={control.id}
            disabled={control.disabled}
            aria-invalid={control['aria-invalid']}
            aria-describedby={[
              valueId,
              control.required ? requiredId : undefined,
              control['aria-describedby'],
            ]
              .filter(Boolean)
              .join(' ')}
            className={styles.trigger}
          >
            <Icon icon={CalendarIcon} size="sm" className={styles.icon} />
            <span id={valueId} className={display ? styles.value : styles.placeholder}>
              {display ?? placeholder ?? messages.selectDate}
            </span>
            {control.required ? (
              <VisuallyHidden id={requiredId}>{messages.required}</VisuallyHidden>
            ) : null}
          </button>
        </PopoverTrigger>
        {clearable && display && !control.disabled ? (
          <IconButton
            icon={X}
            label={messages.clear}
            variant="ghost"
            size="sm"
            className={styles.clear}
            onClick={() => {
              onClear();
              triggerRef.current?.focus();
            }}
          />
        ) : null}
      </div>
      <PopoverContent
        width="auto"
        align="start"
        aria-label={messages.selectDate}
        // The calendar focuses the selected day (or today) itself.
        onOpenAutoFocus={(event) => {
          event.preventDefault();
        }}
      >
        {calendar}
      </PopoverContent>
    </Popover>
  );
}
