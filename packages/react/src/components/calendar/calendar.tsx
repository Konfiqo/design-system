'use client';

import { useMemo } from 'react';
import { DayPicker, type ClassNames, type Matcher } from 'react-day-picker';
import { enUS } from 'date-fns/locale/en-US';
import { tr } from 'date-fns/locale/tr';
import styles from '../../generated/styles/calendar.js';
import { useLocale, useMessages } from '../../internal/context.js';
import { cx } from '../../internal/cx.js';
import { formatIsoDate, nextRange, parseIsoDate, type DateRange } from '../../internal/dates.js';

export type { DateRange } from '../../internal/dates.js';

interface CalendarBaseProps {
  /** Earliest selectable date (YYYY-MM-DD). */
  min?: string;
  /** Latest selectable date (YYYY-MM-DD). */
  max?: string;
  /** Return true for ISO dates that cannot be picked. */
  disabledDates?: (iso: string) => boolean;
  /** Month shown first (any date in it). Default: the value, else today. */
  defaultMonth?: string;
  /** Focus the selected day (or today) on mount. */
  autoFocus?: boolean;
  className?: string;
}

export interface SingleCalendarProps extends CalendarBaseProps {
  mode?: 'single';
  value?: string | null;
  onValueChange?: (iso: string) => void;
}

export interface RangeCalendarProps extends CalendarBaseProps {
  mode: 'range';
  value?: DateRange;
  onValueChange?: (range: DateRange) => void;
}

export type CalendarProps = SingleCalendarProps | RangeCalendarProps;

const CLASS_NAMES: Partial<ClassNames> = {
  root: styles.root,
  months: styles.months,
  month: styles.month,
  month_caption: styles.caption,
  caption_label: styles.captionLabel,
  nav: styles.nav,
  button_previous: styles.navButton,
  button_next: styles.navButton,
  chevron: styles.chevron,
  month_grid: styles.grid,
  weekday: styles.weekday,
  day: styles.day,
  day_button: styles.dayButton,
  selected: styles.selected,
  today: styles.today,
  outside: styles.outside,
  disabled: styles.disabled,
  range_start: styles.rangeStart,
  range_middle: styles.rangeMiddle,
  range_end: styles.rangeEnd,
  hidden: styles.hidden,
};

const parse = (s: string | null | undefined) => (s ? (parseIsoDate(s) ?? undefined) : undefined);

/** A month grid for picking a date or a range; values are date-only ISO strings. */
export function Calendar(props: CalendarProps) {
  const { min, max, disabledDates, defaultMonth, autoFocus, className } = props;
  const locale = useLocale();
  const messages = useMessages();
  const minDate = parse(min);
  const maxDate = parse(max);

  const disabled = useMemo(() => {
    const matchers: Matcher[] = [];
    const lower = parse(min);
    const upper = parse(max);
    if (lower) matchers.push({ before: lower });
    if (upper) matchers.push({ after: upper });
    if (disabledDates) matchers.push((d: Date) => disabledDates(formatIsoDate(d)));
    return matchers;
  }, [min, max, disabledDates]);

  const firstSelected = props.mode === 'range' ? parse(props.value?.from) : parse(props.value);
  const shared = {
    locale: locale === 'tr' ? tr : enUS,
    weekStartsOn: locale === 'tr' ? (1 as const) : (0 as const),
    defaultMonth: parse(defaultMonth) ?? firstSelected ?? new Date(),
    ...(minDate ? { startMonth: minDate } : {}),
    ...(maxDate ? { endMonth: maxDate } : {}),
    disabled,
    autoFocus: autoFocus ?? false,
    classNames: CLASS_NAMES,
    className: cx(styles.root, className),
    labels: {
      labelPrevious: () => messages.previousMonth,
      labelNext: () => messages.nextMonth,
      labelNav: () => messages.calendarNavigation,
      labelDayButton: (
        date: Date,
        modifiers: Record<string, boolean>,
        _options?: unknown,
        lib?: { format: (d: Date, f: string) => string },
      ) => {
        let label = lib ? lib.format(date, 'PPPP') : formatIsoDate(date);
        if (modifiers['today']) label = `${messages.today}, ${label}`;
        if (modifiers['selected']) label = `${label}, ${messages.selected}`;
        return label;
      },
    },
  };

  if (props.mode === 'range') {
    const { value = { from: null, to: null }, onValueChange } = props;
    const from = parse(value.from);
    return (
      <DayPicker
        {...shared}
        mode="range"
        selected={from ? { from, to: parse(value.to) } : undefined}
        onSelect={(_range, day) => onValueChange?.(nextRange(value, formatIsoDate(day)))}
      />
    );
  }

  const { value, onValueChange } = props;
  return (
    <DayPicker
      {...shared}
      mode="single"
      required
      selected={parse(value)}
      onSelect={(_date, day) => onValueChange?.(formatIsoDate(day))}
    />
  );
}
