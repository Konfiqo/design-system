import type { Meta, StoryObj } from '@storybook/react';
import { cardContract } from '@konfiqo/foundations';
import { Button } from '../button/button.js';
import { Card, CardBody, CardFooter, CardHeader } from './card.js';

const meta = { title: 'Display/Card', component: Card } satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Card {...args} style={{ maxWidth: 360 }}>
      <CardHeader
        title="Gelir"
        description="Bu ay"
        actions={
          <Button size="sm" variant="outline">
            Dışa aktar
          </Button>
        }
      />
      <CardBody>₺ 128.400,00</CardBody>
      <CardFooter>Son güncelleme: bugün</CardFooter>
    </Card>
  ),
};

export const Paddings: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12, maxWidth: 360 }}>
      {cardContract.props.padding.values.map((padding) => (
        <Card key={padding} padding={padding}>
          <CardBody>padding {padding}</CardBody>
        </Card>
      ))}
    </div>
  ),
};
