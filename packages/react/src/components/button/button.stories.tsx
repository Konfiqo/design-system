import type { Meta, StoryObj } from '@storybook/react';
import { buttonContract } from '@konfiqo/foundations';
import { ArrowRight, Filter, Plus } from '@konfiqo/icons-react';
import { IconButton } from '../icon-button/icon-button.js';
import { Button } from './button.js';

const meta = {
  title: 'Actions/Button',
  component: Button,
  args: { children: 'Kaydet' },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {buttonContract.props.variant.values.map((variant) => (
        <Button key={variant} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      {buttonContract.props.size.values.map((size) => (
        <Button key={size} size={size}>
          {size}
        </Button>
      ))}
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8 }}>
      <Button loading>Kaydediliyor</Button>
      <Button disabled>Devre dışı</Button>
      <Button startIcon={Plus}>Yeni sipariş</Button>
      <Button variant="outline" endIcon={ArrowRight}>
        Devam
      </Button>
    </div>
  ),
};

/** The identity board: primary (ink), secondary (raised), ghost, tinted danger, small, round icon. */
export const Board: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <Button>Kaydet</Button>
        <Button variant="secondary">Dışa aktar</Button>
        <Button variant="ghost">Vazgeç</Button>
        <Button variant="danger">Sil</Button>
        <Button variant="accent" startIcon={Plus}>
          Yeni seviye
        </Button>
        <Button variant="outline">Ayrıntılar</Button>
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <Button size="sm">Küçük</Button>
        <IconButton icon={Filter} label="Filtre" variant="secondary" />
        <Button disabled>Pasif</Button>
        <Button variant="secondary" loading>
          Kaydediliyor
        </Button>
        <Button size="lg">Büyük</Button>
      </div>
    </div>
  ),
};

export const AsLink: Story = {
  render: () => (
    <Button asChild variant="outline">
      <a href="#orders">Siparişler</a>
    </Button>
  ),
};

export const FullWidth: Story = { args: { fullWidth: true } };
