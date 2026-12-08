import type { Meta, StoryObj } from '@storybook/react';
import { alertContract } from '@konfiqo/foundations';
import { Button } from '../button/button.js';
import { Alert } from './alert.js';

const meta = {
  title: 'Display/Alert',
  component: Alert,
  args: { title: 'Senkronizasyon tamamlandı', children: '42 kayıt güncellendi.' },
} satisfies Meta<typeof Alert>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tones: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 8, maxWidth: 520 }}>
      {alertContract.props.tone.values.map((tone) => (
        <Alert key={tone} tone={tone} title={tone}>
          Mesaj metni
        </Alert>
      ))}
    </div>
  ),
};

export const WithAction: Story = {
  args: {
    tone: 'danger',
    title: 'Kaydedilemedi',
    children: 'Bağlantı koptu.',
    action: (
      <Button size="sm" variant="outline">
        Tekrar dene
      </Button>
    ),
  },
};
