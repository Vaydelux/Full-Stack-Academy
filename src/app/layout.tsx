import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { ProgressStorageSync } from '@/components/course/ProgressStorageSync';
import { getPublicOrigin } from '@/lib/academy/site';

const appSans = Plus_Jakarta_Sans({
  variable: '--font-app-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

const appMono = JetBrains_Mono({
  variable: '--font-app-mono',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: getPublicOrigin() ? new URL(getPublicOrigin()!) : undefined,
  title: 'Full-Stack Engineering Academy',
  description:
    'Learn full-stack engineering: 28 tracks, 111 modules, 889 authored topics, practical exercises and 303 technical references.',
};

export const viewport: Viewport = {
  themeColor: '#090A0F',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body
        className={`${appSans.variable} ${appMono.variable} antialiased overflow-hidden`}
      >
        <ProgressStorageSync />
        {children}
      </body>
    </html>
  );
}
