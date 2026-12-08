import type { Meta, StoryObj } from '@storybook/react';
import { Avatar } from '../avatar/avatar.js';
import { Breadcrumbs } from '../breadcrumbs/breadcrumbs.js';
import { TopBar } from './top-bar.js';

const meta = {
  title: 'Shell/TopBar',
  component: TopBar,
  args: {
    start: <Breadcrumbs items={[{ label: 'Siparişler', href: '#orders' }, { label: 'S-1001' }]} />,
    end: <Avatar name="Ayşe Yılmaz" size="sm" />,
  },
} satisfies Meta<typeof TopBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
