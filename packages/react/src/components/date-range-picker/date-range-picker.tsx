'use client';

import { useState } from 'react';
import { useLocale } from '../../internal/context.js';
import { formatDisplay, type DateRange } from '../../internal/dates.js';
import { useControllable } from '../../internal/use-controllable.js';
import { Calendar } from '../calendar/calendar.js';
import { PickerFrame, type PickerProps } from '../date-picker/picker-frame.js';

export interface DateRangePickerProps extends PickerProps {
  /** Controlled range of ISO dates; either end may be null. */
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (range: DateRange) => void;
}

const EMPTY: DateRange = { from: null, to: null };

/** A field that opens a calendar to pick a from/to range; an end before the start swaps them. */
export function DateRangePicker({
  value,
  defaultValue = EMPTY,
  onValueChange,
  min,
  max,
  disabledDates,
  ...rest
}: DateRangePickerProps) {
  const locale = useLocale();
  const [current, setCurrent] = useControllable(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const from = current.from ? formatDisplay(current.from, locale) : '';
  const to = current.to ? formatDisplay(current.to, locale) : '';
  const display = from ? `${from} – ${to || '…'}` : null;
  return (
    <PickerFrame
      {...rest}
      display={display}
      onClear={() => {
        setCurrent(EMPTY);
      }}
      open={open}
      onOpenChange={setOpen}
      calendar={
        <Calendar
          mode="range"
          autoFocus
          value={current}
          {...(min === undefined ? {} : { min })}
          {...(max === undefined ? {} : { max })}
          {...(disabledDates === undefined ? {} : { disabledDates })}
          onValueChange={(range) => {
            setCurrent(range);
            if (range.to !== null) setOpen(false);
          }}
        />
      }
    />
  );
}
