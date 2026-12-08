'use client';

import { useState } from 'react';
import { useLocale } from '../../internal/context.js';
import { formatDisplay, parseIsoDate } from '../../internal/dates.js';
import { useControllable } from '../../internal/use-controllable.js';
import { Calendar } from '../calendar/calendar.js';
import { PickerFrame, type PickerProps } from './picker-frame.js';

export interface DatePickerProps extends PickerProps {
  /** Controlled ISO date (YYYY-MM-DD) or null. */
  value?: string | null;
  defaultValue?: string | null;
  /** Called with the picked ISO date, or null when cleared. */
  onValueChange?: (iso: string | null) => void;
}

/** A field that opens a calendar to pick one date. */
export function DatePicker({
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  disabledDates,
  ...rest
}: DatePickerProps) {
  const locale = useLocale();
  const [current, setCurrent] = useControllable(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const valid = current !== null && parseIsoDate(current) ? current : null;
  return (
    <PickerFrame
      {...rest}
      display={valid ? formatDisplay(valid, locale) : null}
      onClear={() => {
        setCurrent(null);
      }}
      open={open}
      onOpenChange={setOpen}
      calendar={
        <Calendar
          autoFocus
          value={valid}
          {...(min === undefined ? {} : { min })}
          {...(max === undefined ? {} : { max })}
          {...(disabledDates === undefined ? {} : { disabledDates })}
          onValueChange={(iso) => {
            setCurrent(iso);
            setOpen(false);
          }}
        />
      }
    />
  );
}
