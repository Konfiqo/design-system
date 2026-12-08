import type { Meta, StoryObj } from '@storybook/react';
import { gridContract } from '@konfiqo/foundations';
import { Grid } from './grid.js';

const cells = (n: number) =>
  Array.from({ length: n }, (_, i) => (
    <div key={i} style={{ padding: 8, border: '1px dashed var(--ds-color-border-default)' }}>
      {i + 1}
    </div>
  ));

const meta = { title: 'Layout/Grid', component: Grid } satisfies Meta<typeof Grid>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Columns: Story = { args: { columns: 3, children: cells(6) } };

export const MinItemWidth: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 24 }}>
      {gridContract.props.minItemWidth.values.map((min) => (
        <Grid key={min} minItemWidth={min}>
          {cells(6)}
        </Grid>
      ))}
    </div>
  ),
};
