import {
  AppShell,
  Breadcrumbs,
  Button,
  Card,
  CardBody,
  CardHeader,
  Page,
  PageBody,
  PageHeader,
  Stack,
  TopBar,
} from '@konfiqo/react';
import { ClientDemo } from './client-demo';
import { Navigation } from './navigation';

/** A server component: everything here prerenders to static HTML. */
export default function Home() {
  return (
    <AppShell
      sidebar={<Navigation />}
      topBar={<TopBar start={<Breadcrumbs items={[{ label: 'Panel' }]} />} />}
    >
      <Page>
        <PageHeader
          title="Panel"
          description="Next.js App Router ile @konfiqo/react"
          actions={<Button>Yeni sipariş</Button>}
        />
        <PageBody>
          <Stack gap="md">
            <Card>
              <CardHeader title="Sunucu bileşeni" description="Statik olarak üretildi" />
              <CardBody>Bu kart sunucuda render edildi.</CardBody>
            </Card>
            <Card>
              <CardHeader title="İstemci adası" />
              <CardBody>
                <ClientDemo />
              </CardBody>
            </Card>
          </Stack>
        </PageBody>
      </Page>
    </AppShell>
  );
}
