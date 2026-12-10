import type { Meta, StoryObj } from '@storybook/react';
import { Input } from '../input/input.js';
import { NativeSelect } from '../native-select/native-select.js';
import { Textarea } from '../textarea/textarea.js';
import { Field } from './field.js';

const meta = {
  title: 'Forms/Field',
  component: Field,
  args: { label: 'E-posta', children: <Input type="email" placeholder="ad@firma.com" /> },
} satisfies Meta<typeof Field>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithDescription: Story = { args: { description: 'Faturalar bu adrese gönderilir.' } };
export const WithError: Story = { args: { error: 'Geçerli bir e-posta adresi girin.' } };
export const Required: Story = { args: { required: true } };
export const Disabled: Story = { args: { disabled: true } };

/** The form board: muted fills, help text under the field, a tinted invalid state. */
export const Board: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 14, maxWidth: 420 }}>
      <Field label="Seviye adı">
        <Input defaultValue="Gümüş" />
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field label="Eşik puanı">
          <Input defaultValue="1.000" inputMode="numeric" endAdornment="puan" />
        </Field>
        <Field label="Para birimi">
          <NativeSelect
            defaultValue="try"
            options={[
              { value: 'try', label: 'TRY' },
              { value: 'eur', label: 'EUR' },
            ]}
          />
        </Field>
      </div>
      <Field label="Geçerlilik (ay)" description="Kazanılan puanın kaç ay geçerli olacağı.">
        <Input placeholder="Boş bırakılırsa puan sona ermez" />
      </Field>
      <Field label="Kod" error="Kod yalnızca küçük harf, rakam ve tire içerebilir.">
        <Input defaultValue="gümüş" />
      </Field>
    </div>
  ),
};

export const Controls: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, maxWidth: 360 }}>
      <Field label="Ad" required>
        <Input />
      </Field>
      <Field label="Ülke" description="Teslimat ülkesi">
        <NativeSelect
          placeholder="Seçin"
          options={[
            { value: 'tr', label: 'Türkiye' },
            { value: 'de', label: 'Almanya' },
          ]}
        />
      </Field>
      <Field label="Not" error="En fazla 200 karakter">
        <Textarea />
      </Field>
    </div>
  ),
};
