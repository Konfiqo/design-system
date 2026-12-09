import type { Meta, StoryObj } from '@storybook/react';
import { sheetContract } from '@konfiqo/foundations';
import { Alert } from '../alert/alert.js';
import { Button } from '../button/button.js';
import { Field } from '../field/field.js';
import { Input } from '../input/input.js';
import { Sheet } from './sheet.js';

const meta = {
  title: 'Overlays/Sheet',
  component: Sheet,
  args: {
    title: 'Müşteri',
    description: 'Ayşe Yılmaz',
    trigger: <Button>Aç</Button>,
    children: 'Detaylar',
  },
} satisfies Meta<typeof Sheet>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** The panel board: fields on the card colour, an info card, a sticky footer with actions. */
export const Form: Story = {
  args: {
    title: 'Gümüş',
    description: 'Seviye 2',
    trigger: <Button>Seviyeyi düzenle</Button>,
    footer: (
      <>
        <Button variant="danger" style={{ marginInlineEnd: 'auto' }}>
          Sil
        </Button>
        <Button variant="ghost">Vazgeç</Button>
        <Button>Kaydet</Button>
      </>
    ),
    children: (
      <div style={{ display: 'grid', gap: 16 }}>
        <Field label="Etiket">
          <Input defaultValue="Gümüş" />
        </Field>
        <Field label="Kod">
          <Input defaultValue="silver" />
        </Field>
        <Field label="Eşik puanı">
          <Input defaultValue="1.000" inputMode="numeric" />
        </Field>
        <Alert tone="info" title="Bu değişikliğin etkisi">
          Eşik 1.200 olursa 38 üye Bronz’a düşer. Örnek veri.
        </Alert>
      </div>
    ),
  },
};

export const Sides: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8 }}>
      {sheetContract.props.side.values.map((side) => (
        <Sheet
          key={side}
          side={side}
          title={`Kenar ${side}`}
          trigger={<Button variant="outline">{side}</Button>}
        >
          İçerik
        </Sheet>
      ))}
    </div>
  ),
};
