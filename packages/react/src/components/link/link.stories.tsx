import type { Meta, StoryObj } from '@storybook/react';
import { Link } from './link.js';

const meta = {
  title: 'Typography/Link',
  component: Link,
  args: { href: '#', children: 'Tüm siparişler' },
} satisfies Meta<typeof Link>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const External: Story = {
  args: { href: 'https://example.com', external: true, children: 'Dokümantasyon' },
};
