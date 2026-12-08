import type { Meta, StoryObj } from '@storybook/react';
import { headingContract } from '@konfiqo/foundations';
import { Heading } from './heading.js';

const meta = {
  title: 'Typography/Heading',
  component: Heading,
  args: { level: 2, children: 'Siparişler' },
} satisfies Meta<typeof Heading>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Levels: Story = {
  render: () => (
    <div>
      {([1, 2, 3, 4, 5, 6] as const).map((level) => (
        <Heading key={level} level={level}>
          Heading {level}
        </Heading>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div>
      {headingContract.props.size.values.map((size) => (
        <Heading key={size} level={2} size={size}>
          Size {size}
        </Heading>
      ))}
    </div>
  ),
};

export const Truncate: Story = {
  render: () => (
    <div style={{ width: 240 }}>
      <Heading level={2} truncate>
        Çok uzun bir başlık metni tek satıra sığmayacak kadar uzun
      </Heading>
    </div>
  ),
};
