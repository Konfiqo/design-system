import { defineContract } from '../contract.js';

export const separatorContract = defineContract({
  name: 'Separator',
  description: 'A thin line between groups of content.',
  props: {
    orientation: {
      values: ['horizontal', 'vertical'],
      default: 'horizontal',
      description: 'Direction of the line.',
    },
    decorative: {
      type: 'boolean',
      default: true,
      description:
        'Purely visual (hidden from assistive technology). Set false when it separates meaningful sections.',
    },
  },
  example: '<Separator />',
});

const SPACE = ['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

export const stackContract = defineContract({
  name: 'Stack',
  description: 'Lays out children in a row or column with a gap from the spacing scale.',
  props: {
    direction: { values: ['column', 'row'], default: 'column', description: 'Main axis.' },
    gap: { values: SPACE, default: 'md', description: 'Space between children (spacing scale).' },
    align: {
      values: ['stretch', 'start', 'center', 'end', 'baseline'],
      default: 'stretch',
      description: 'Cross-axis alignment.',
    },
    justify: {
      values: ['start', 'center', 'end', 'between'],
      default: 'start',
      description: 'Main-axis distribution.',
    },
    wrap: { type: 'boolean', default: false, description: 'Let children wrap onto new lines.' },
    as: {
      values: ['div', 'section', 'ul', 'ol', 'nav'],
      default: 'div',
      description: 'Rendered element (lists lose their bullets).',
    },
  },
  example: '<Stack gap="sm"><Text>One</Text><Text>Two</Text></Stack>',
});

export const gridContract = defineContract({
  name: 'Grid',
  description:
    'A grid with a fixed number of columns, or as many columns of a minimum width as fit.',
  props: {
    columns: { type: 'number', description: 'Fixed column count, 1–12.' },
    minItemWidth: {
      values: ['xs', 'sm', 'md', 'lg'],
      description:
        'Responsive alternative to columns: fit as many columns of at least 10/14/18/24rem as the width allows.',
    },
    gap: { values: SPACE, default: 'md', description: 'Space between cells (spacing scale).' },
  },
  example: '<Grid minItemWidth="sm"><Card>A</Card><Card>B</Card></Grid>',
});

export const visuallyHiddenContract = defineContract({
  name: 'VisuallyHidden',
  description: 'Content for assistive technology only.',
  props: {
    children: { type: 'node', required: true, description: 'Text read by screen readers.' },
  },
  example: '<VisuallyHidden>Opens in a new tab</VisuallyHidden>',
});
