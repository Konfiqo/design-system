import { defineContract } from '../contract.js';

const VARIANTS = ['primary', 'accent', 'secondary', 'outline', 'ghost', 'danger', 'link'] as const;
const SIZES = ['md', 'sm', 'lg'] as const;

export const buttonContract = defineContract({
  name: 'Button',
  description: 'Triggers an action. Use `primary` for the one main action of a view.',
  props: {
    variant: {
      values: VARIANTS,
      default: 'primary',
      description:
        'Emphasis: `primary` (ink) for the main action, `accent` for a highlighted creation action, `danger` for destructive actions.',
    },
    size: { values: SIZES, default: 'md', description: 'Height from the control-size tokens.' },
    loading: {
      type: 'boolean',
      default: false,
      description: 'Shows a spinner, keeps the width and blocks activation (aria-busy).',
    },
    startIcon: { type: 'icon', description: 'Icon before the label.' },
    endIcon: { type: 'icon', description: 'Icon after the label.' },
    fullWidth: { type: 'boolean', default: false, description: 'Fill the container width.' },
    asChild: {
      type: 'boolean',
      default: false,
      description: 'Style the child element (e.g. a link) as a button.',
    },
    type: {
      values: ['button', 'submit', 'reset'],
      default: 'button',
      description: 'Form behaviour; never submits by default.',
    },
  },
  example: '<Button variant="primary" startIcon={Plus}>New order</Button>',
});

export const iconButtonContract = defineContract({
  name: 'IconButton',
  description: 'A square button showing only an icon; its label is the accessible name.',
  props: {
    icon: { type: 'icon', required: true, description: 'The icon shown.' },
    label: {
      type: 'string',
      required: true,
      description: 'Accessible name (and tooltip text if wrapped in Tooltip).',
    },
    variant: { values: VARIANTS, default: 'ghost', description: 'Emphasis.' },
    size: {
      values: SIZES,
      default: 'md',
      description: 'Square size from the control-size tokens.',
    },
    loading: {
      type: 'boolean',
      default: false,
      description: 'Shows a spinner and blocks activation.',
    },
  },
  example: '<IconButton icon={Trash} label="Delete" variant="danger" />',
});

export const spinnerContract = defineContract({
  name: 'Spinner',
  description: 'An indeterminate activity indicator announced as a status.',
  props: {
    size: { values: SIZES, default: 'md', description: 'Diameter from the icon-size tokens.' },
    label: { type: 'string', description: 'Announced text. Default: the locale\'s "Loading".' },
  },
  example: '<Spinner />',
});
