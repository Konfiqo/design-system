import { defineContract } from '../contract.js';

const SIZES = ['md', 'sm', 'lg'] as const;

export const fieldContract = defineContract({
  name: 'Field',
  description: 'Labels one form control and wires its description, error and required state.',
  props: {
    label: {
      type: 'node',
      required: true,
      description: "Visible label; becomes the control's accessible name.",
    },
    description: { type: 'node', description: 'Help text, read after the label.' },
    error: { type: 'node', description: 'Error text; marks the control invalid and is announced.' },
    required: { type: 'boolean', default: false, description: 'Marks the control required.' },
    disabled: { type: 'boolean', default: false, description: 'Disables the control.' },
    children: { type: 'element', required: true, description: 'One control (Input, Select, …).' },
  },
  example: '<Field label="E-posta" error={error}><Input type="email" /></Field>',
});

export const labelContract = defineContract({
  name: 'Label',
  description: 'A standalone label for a control outside Field.',
  props: {
    htmlFor: { type: 'string', description: 'Id of the labelled control.' },
    required: { type: 'boolean', default: false, description: 'Shows the required marker.' },
  },
  example: '<Label htmlFor="q">Ara</Label>',
});

export const inputContract = defineContract({
  name: 'Input',
  description: 'A single-line text input.',
  props: {
    size: { values: SIZES, default: 'md', description: 'Height from the control-size tokens.' },
    invalid: {
      type: 'boolean',
      default: false,
      description: 'Invalid styling and aria-invalid (automatic inside a Field with an error).',
    },
    startAdornment: { type: 'node', description: 'Content before the text (icon, unit).' },
    endAdornment: { type: 'node', description: 'Content after the text (icon, unit).' },
    type: { type: 'string', default: 'text', description: 'Native input type.' },
  },
  example: '<Input placeholder="Ara" />',
});

export const textareaContract = defineContract({
  name: 'Textarea',
  description: 'A multi-line text input.',
  props: {
    invalid: { type: 'boolean', default: false, description: 'Invalid styling and aria-invalid.' },
    rows: { type: 'number', default: 3, description: 'Visible lines.' },
    resize: {
      values: ['vertical', 'none'],
      default: 'vertical',
      description: 'Whether the user can resize it.',
    },
  },
  example: '<Textarea rows={4} />',
});

export const nativeSelectContract = defineContract({
  name: 'NativeSelect',
  description: "The platform's own select: best on mobile and for long, simple lists.",
  props: {
    options: { type: 'array', required: true, description: 'Items: { value, label, disabled? }.' },
    placeholder: { type: 'string', description: 'Shown, unselectable, while the value is empty.' },
    size: { values: SIZES, default: 'md', description: 'Height from the control-size tokens.' },
    invalid: { type: 'boolean', default: false, description: 'Invalid styling and aria-invalid.' },
  },
  example: '<NativeSelect options={[{ value: "tr", label: "Türkiye" }]} placeholder="Ülke" />',
});

export const checkboxContract = defineContract({
  name: 'Checkbox',
  description: 'A checkbox with an optional label; supports an indeterminate state.',
  props: {
    checked: { type: 'boolean', description: "Controlled state: true, false or 'indeterminate'." },
    defaultChecked: {
      type: 'boolean',
      default: false,
      description: 'Initial state when uncontrolled.',
    },
    onCheckedChange: { type: 'function', description: 'Called with the new state.' },
    label: { type: 'node', description: 'Clickable label (omit inside a Field).' },
    description: { type: 'node', description: 'Help text under the label.' },
    disabled: { type: 'boolean', default: false, description: 'Disables it.' },
    invalid: { type: 'boolean', default: false, description: 'Invalid styling and aria-invalid.' },
  },
  example: '<Checkbox label="Koşulları kabul ediyorum" />',
});

export const switchContract = defineContract({
  name: 'Switch',
  description: 'An on/off toggle that takes effect immediately.',
  props: {
    checked: { type: 'boolean', description: 'Controlled state.' },
    defaultChecked: {
      type: 'boolean',
      default: false,
      description: 'Initial state when uncontrolled.',
    },
    onCheckedChange: { type: 'function', description: 'Called with the new state.' },
    label: { type: 'node', description: 'Clickable label (omit inside a Field).' },
    size: { values: ['md', 'sm'], default: 'md', description: 'Track size.' },
    disabled: { type: 'boolean', default: false, description: 'Disables it.' },
  },
  example: '<Switch label="Bildirimler" defaultChecked />',
});

export const radioGroupContract = defineContract({
  name: 'RadioGroup',
  description: 'Pick exactly one of a few visible options.',
  props: {
    options: {
      type: 'array',
      required: true,
      description: 'Items: { value, label, description?, disabled? }.',
    },
    value: { type: 'string', description: 'Controlled value.' },
    defaultValue: { type: 'string', description: 'Initial value when uncontrolled.' },
    onValueChange: { type: 'function', description: 'Called with the new value.' },
    orientation: {
      values: ['vertical', 'horizontal'],
      default: 'vertical',
      description: 'Layout and arrow-key axis.',
    },
    disabled: { type: 'boolean', default: false, description: 'Disables every option.' },
  },
  example: '<RadioGroup aria-label="Teslimat" options={[{ value: "std", label: "Standart" }]} />',
});

export const selectContract = defineContract({
  name: 'Select',
  description: 'Pick one option from a styled list (keyboard and typeahead).',
  props: {
    options: { type: 'array', description: 'Items: { value, label, disabled? }.' },
    groups: {
      type: 'array',
      description: 'Grouped items: { label, options }[] (instead of options).',
    },
    value: { type: 'string', description: 'Controlled value.' },
    defaultValue: { type: 'string', description: 'Initial value when uncontrolled.' },
    onValueChange: { type: 'function', description: 'Called with the new value.' },
    placeholder: { type: 'string', description: 'Shown while nothing is selected.' },
    size: {
      values: ['md', 'sm', 'lg'],
      default: 'md',
      description: 'Height from the control-size tokens.',
    },
    invalid: { type: 'boolean', default: false, description: 'Invalid styling and aria-invalid.' },
    disabled: { type: 'boolean', default: false, description: 'Disables it.' },
  },
  example: '<Select aria-label="Durum" options={[{ value: "open", label: "Açık" }]} />',
});
