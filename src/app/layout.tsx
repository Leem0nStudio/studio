
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { I18nProvider } from '@/lib/i18n.tsx';
import { AuthProvider } from '@/lib/firebase.tsx';

export const metadata: Metadata = {
  title: 'Character Engine',
  description: 'Construct AI prompts for character generation.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Font for Retro Pixel Art style */}
        <link
          href="https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
        <AuthProvider>
            <I18nProvider>
                {children}
                <Toaster />
            </I18nProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
