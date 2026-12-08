import type { Meta, StoryObj } from '@storybook/react';
import { textContract } from '@konfiqo/foundations';
import { Text } from './text.js';

const meta = {
  title: 'Typography/Text',
  component: Text,
  args: { children: 'Son güncelleme bugün' },
} satisfies Meta<typeof Text>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => (
    <div>
      {textContract.props.size.values.map((size) => (
        <Text key={size} size={size}>
          Size {size}
        </Text>
      ))}
    </div>
  ),
};

export const Tones: Story = {
  render: () => (
    <div>
      {textContract.props.tone.values.map((tone) => (
        <Text key={tone} tone={tone}>
          Tone {tone}
        </Text>
      ))}
    </div>
  ),
};

export const Weights: Story = {
  render: () => (
    <div>
      {textContract.props.weight.values.map((weight) => (
        <Text key={weight} weight={weight}>
          Weight {weight}
        </Text>
      ))}
    </div>
  ),
};

export const MonoAndTruncate: Story = {
  render: () => (
    <div style={{ width: 200 }}>
      <Text mono>INV-2026-000123</Text>
      <Text truncate>Uzun bir açıklama metni tek satırda kısaltılır</Text>
    </div>
  ),
};
