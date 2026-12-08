import { defineContract } from '../contract.js';
import { CONTROL_SIZES } from '../scales.js';

const PICKER_PROPS = {
  min: { type: 'string', description: 'Earliest selectable date (YYYY-MM-DD).' },
  max: { type: 'string', description: 'Latest selectable date (YYYY-MM-DD).' },
  disabledDates: {
    type: 'function',
    description: '(iso) => true for dates that cannot be picked.',
  },
  placeholder: { type: 'string', description: 'Shown while empty.' },
  clearable: {
    type: 'boolean',
    default: true,
    description: 'Show a clear button when a value is set.',
  },
  size: {
    values: CONTROL_SIZES,
    default: 'md',
    description: 'Height from the control-size tokens.',
  },
  invalid: { type: 'boolean', default: false, description: 'Invalid styling and aria-invalid.' },
  disabled: { type: 'boolean', default: false, description: 'Disables it.' },
} as const;

export const calendarContract = defineContract({
  name: 'Calendar',
  description:
    'A month grid for picking a date or a range. Values are date-only ISO strings (YYYY-MM-DD).',
  props: {
    mode: {
      values: ['single', 'range'],
      default: 'single',
      description: 'One date or a from/to range.',
    },
    value: { type: 'object', description: 'ISO date or null; for ranges { from, to }.' },
    onValueChange: { type: 'function', description: 'Called with the new value.' },
    min: PICKER_PROPS.min,
    max: PICKER_PROPS.max,
    disabledDates: PICKER_PROPS.disabledDates,
    defaultMonth: {
      type: 'string',
      description: 'Month shown first (any date in it); default the value or today.',
    },
  },
  example: '<Calendar value="2026-03-29" onValueChange={setDate} />',
});

export const datePickerContract = defineContract({
  name: 'DatePicker',
  description: 'A field that opens a calendar to pick one date (YYYY-MM-DD).',
  props: {
    value: { type: 'string', description: 'Controlled ISO date or null.' },
    defaultValue: { type: 'string', description: 'Initial ISO date when uncontrolled.' },
    onValueChange: {
      type: 'function',
      description: 'Called with the ISO date, or null when cleared.',
    },
    ...PICKER_PROPS,
  },
  example: '<Field label="Vade"><DatePicker value={due} onValueChange={setDue} /></Field>',
});

export const dateRangePickerContract = defineContract({
  name: 'DateRangePicker',
  description: 'A field that opens a calendar to pick a from/to range of ISO dates.',
  props: {
    value: { type: 'object', description: 'Controlled { from, to } (ISO dates or null).' },
    defaultValue: { type: 'object', description: 'Initial range when uncontrolled.' },
    onValueChange: { type: 'function', description: 'Called with the new range.' },
    ...PICKER_PROPS,
  },
  example: '<DateRangePicker aria-label="Dönem" value={range} onValueChange={setRange} />',
});
