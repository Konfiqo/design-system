import { defineContract } from '../contract.js';

export const headingContract = defineContract({
  name: 'Heading',
  description:
    'A section heading. The level sets the document outline; size only changes the look.',
  props: {
    level: { type: 'number', required: true, description: 'Heading level 1–6 (h1–h6).' },
    size: {
      values: ['sm', 'md', 'lg', 'xl', '2xl'],
      description: 'Visual size. Default from level: 1→2xl, 2→xl, 3→lg, 4–6→md.',
    },
    truncate: { type: 'boolean', default: false, description: 'One line with an ellipsis.' },
  },
  example: '<Heading level={2}>Orders</Heading>',
});

export const textContract = defineContract({
  name: 'Text',
  description: 'Body text.',
  props: {
    as: { values: ['p', 'span', 'div', 'label'], default: 'p', description: 'Rendered element.' },
    size: { values: ['md', 'xs', 'sm', 'lg'], default: 'md', description: 'Font size.' },
    tone: {
      values: ['default', 'muted', 'danger', 'success', 'warning'],
      default: 'default',
      description: 'Text color role.',
    },
    weight: {
      values: ['regular', 'medium', 'semibold', 'bold'],
      default: 'regular',
      description: 'Font weight.',
    },
    truncate: { type: 'boolean', default: false, description: 'One line with an ellipsis.' },
    mono: {
      type: 'boolean',
      default: false,
      description: 'Monospace font (codes, numbers to compare).',
    },
  },
  example: '<Text tone="muted" size="sm">Last updated today</Text>',
});

export const linkContract = defineContract({
  name: 'Link',
  description: 'An underlined text link that is readable on any brand color.',
  props: {
    href: { type: 'string', required: true, description: 'Destination.' },
    external: {
      type: 'boolean',
      default: false,
      description: 'Opens in a new tab (noopener) and says so to screen readers.',
    },
    asChild: {
      type: 'boolean',
      default: false,
      description: "Style the child element (e.g. a framework's link) instead of an <a>.",
    },
  },
  example: '<Link href="/orders">All orders</Link>',
});
