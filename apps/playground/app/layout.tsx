import '@konfiqo/tokens/css/tokens.css';
import '@konfiqo/react/styles.css';
import type { ReactNode } from 'react';
import { DesignSystemProvider } from '@konfiqo/react';

export const metadata = { title: 'Playground' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" style={{ minHeight: '100%' }}>
      <body style={{ minHeight: '100%', margin: 0 }}>
        <DesignSystemProvider>{children}</DesignSystemProvider>
      </body>
    </html>
  );
}
