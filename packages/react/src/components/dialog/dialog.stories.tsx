import type { Meta, StoryObj } from '@storybook/react';
import { dialogContract } from '@konfiqo/foundations';
import { Button } from '../button/button.js';
import { Field } from '../field/field.js';
import { Input } from '../input/input.js';
import { Dialog } from './dialog.js';

const meta = {
  title: 'Overlays/Dialog',
  component: Dialog,
  args: {
    title: 'Siparişi sil',
    description: 'Bu işlem geri alınamaz.',
    trigger: <Button variant="danger">Sil</Button>,
    footer: (
      <>
        <Button variant="secondary">Vazgeç</Button>
        <Button variant="danger">Sil</Button>
      </>
    ),
  },
} satisfies Meta<typeof Dialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithForm: Story = {
  args: {
    title: 'Yeni müşteri',
    description: undefined,
    trigger: <Button>Yeni müşteri</Button>,
    footer: <Button>Kaydet</Button>,
    children: (
      <Field label="Ad" required>
        <Input />
      </Field>
    ),
  },
};

export const NotDismissible: Story = { args: { dismissible: false } };

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8 }}>
      {dialogContract.props.size.values.map((size) => (
        <Dialog
          key={size}
          size={size}
          title={`Boyut ${size}`}
          trigger={<Button variant="outline">{size}</Button>}
        >
          İçerik
        </Dialog>
      ))}
    </div>
  ),
};
