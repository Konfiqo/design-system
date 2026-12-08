import type { Meta, StoryObj } from '@storybook/react';
import { stackContract } from '@konfiqo/foundations';
import { Stack } from './stack.js';

const Box = ({ label }: { label: string }) => (
  <div style={{ padding: 8, border: '1px dashed var(--ds-color-border-default)' }}>{label}</div>
);

const meta = { title: 'Layout/Stack', component: Stack } satisfies Meta<typeof Stack>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Stack {...args}>
      <Box label="One" />
      <Box label="Two" />
      <Box label="Three" />
    </Stack>
  ),
};

export const Gaps: Story = {
  render: () => (
    <Stack gap="lg">
      {stackContract.props.gap.values.map((gap) => (
        <Stack key={gap} direction="row" gap={gap}>
          <Box label={gap} />
          <Box label={gap} />
        </Stack>
      ))}
    </Stack>
  ),
};

export const Alignment: Story = {
  render: () => (
    <Stack gap="md">
      {stackContract.props.justify.values.map((justify) => (
        <Stack key={justify} direction="row" justify={justify} align="center">
          <Box label={justify} />
          <Box label="B" />
        </Stack>
      ))}
    </Stack>
  ),
};

export const AsList: Story = {
  render: () => (
    <Stack as="ul" gap="xs">
      <li>Orders</li>
      <li>Customers</li>
    </Stack>
  ),
};
