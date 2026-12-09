import type { Meta, StoryObj } from '@storybook/react';
import { pageContract } from '@konfiqo/foundations';
import { Breadcrumbs } from '../breadcrumbs/breadcrumbs.js';
import { Button } from '../button/button.js';
import { Page, PageBody, PageHeader } from './page.js';

const meta = { title: 'Shell/Page', component: Page } satisfies Meta<typeof Page>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Page {...args}>
      <PageHeader
        title="Siparişler"
        description="Tüm satış kanallarından gelen siparişler"
        breadcrumbs={
          <Breadcrumbs items={[{ label: 'Satış', href: '#sales' }, { label: 'Siparişler' }]} />
        }
        actions={<Button>Yeni sipariş</Button>}
      />
      <PageBody>İçerik</PageBody>
    </Page>
  ),
};

export const Widths: Story = {
  render: () => (
    <div>
      {pageContract.props.width.values.map((width) => (
        <Page
          key={width}
          width={width}
          style={{ outline: '1px dashed currentColor', marginBlockEnd: 8 }}
        >
          <PageBody>width {width}</PageBody>
        </Page>
      ))}
    </div>
  ),
};

/** Eyebrow (the section) above the display title, actions at the end. */
export const WithEyebrow: Story = {
  render: (args) => (
    <Page {...args}>
      <PageHeader eyebrow="Satış" title="Siparişler" actions={<Button>Yeni sipariş</Button>} />
      <PageBody>İçerik</PageBody>
    </Page>
  ),
};
