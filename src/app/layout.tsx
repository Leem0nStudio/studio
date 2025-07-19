
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { I18nProvider } from '@/app/i18n';
import { AuthProvider } from '@/lib/firebase.tsx';
import Navbar from '@/components/layout/Navbar';
import { Orbitron, Roboto } from 'next/font/google';

export const metadata: Metadata = {
  title: 'Character Engine',
  description: 'Construct AI prompts for character generation.',
};

const orbitron = Orbitron({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-orbitron',
});

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-roboto',
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${orbitron.variable} ${roboto.variable}`}>
      <body className="font-body antialiased">
        <AuthProvider>
            <I18nProvider>
                <Navbar />
                {children}
                <Toaster />
            </I18nProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
