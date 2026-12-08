'use client';

import { useState } from 'react';
import { Button, DatePicker, Dialog, Field, Select, Stack } from '@konfiqo/react';

export function ClientDemo() {
  const [status, setStatus] = useState('open');
  const [due, setDue] = useState<string | null>('2026-03-29');
  return (
    <Stack gap="md">
      <Field label="Durum">
        <Select
          value={status}
          onValueChange={setStatus}
          options={[
            { value: 'open', label: 'Açık' },
            { value: 'paid', label: 'Ödendi' },
          ]}
        />
      </Field>
      <Field label="Vade">
        <DatePicker value={due} onValueChange={setDue} />
      </Field>
      <Dialog
        title="Siparişi sil"
        description="Bu işlem geri alınamaz."
        trigger={<Button variant="danger">Sil</Button>}
        footer={<Button variant="danger">Sil</Button>}
      />
    </Stack>
  );
}
