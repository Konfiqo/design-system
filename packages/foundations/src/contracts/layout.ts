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
