import type { Metadata, Viewport } from 'next';
import { Space_Grotesk, Instrument_Serif, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { ProgressStorageSync } from '@/components/course/ProgressStorageSync';
import { EditorialBackdrop } from '@/components/ui/EditorialBackdrop';
import { getPublicOrigin } from '@/lib/academy/site';

/* CSS/26 editorial type system — Space Grotesk UI, Instrument Serif
   display italics, JetBrains Mono chrome micro-labels. */
const appSans = Space_Grotesk({
  variable: '--font-app-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const appDisplay = Instrument_Serif({
  variable: '--font-app-display',
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  display: 'swap',
});

const appMono = JetBrains_Mono({
  variable: '--font-app-mono',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

/* Pre-paint theme init: resolves the CSS/26 dual theme (data-theme +
   .dark/.light classes + color-scheme) before first paint — no FOUC.
   Dark-first: without a stored preference the editorial dark theme ships.
   Toggles persist in the fullstack-academy-ui-v1 store. */
const THEME_INIT_SCRIPT =
  "(function(){try{var d=document.documentElement,w='aurora',t='dark',ui=null,v1=null;try{ui=JSON.parse(localStorage.getItem('fullstack-academy-ui-v1')||'null')}catch(e){}if(ui&&typeof ui==='object'){if(ui.wallpaper==='aurora'||ui.wallpaper==='ocean'||ui.wallpaper==='sunset'||ui.wallpaper==='sage'||ui.wallpaper==='titanium')w=ui.wallpaper;if(ui.themeMode==='light'||ui.themeMode==='dark'||ui.themeMode==='system')t=ui.themeMode;}else{try{v1=JSON.parse(localStorage.getItem('fullstack-academy-v1')||'null')}catch(e){}if(v1&&typeof v1==='object'&&(v1.theme==='light'||v1.theme==='dark'))t=v1.theme;}var r=t==='system'?(window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):t;d.classList.toggle('dark',r==='dark');d.classList.toggle('light',r==='light');d.dataset.theme=r;d.dataset.wallpaper=w;d.style.colorScheme=r;}catch(e){d.dataset.theme='dark';}})();";

export const metadata: Metadata = {
  metadataBase: getPublicOrigin() ? new URL(getPublicOrigin()!) : undefined,
  title: 'Full-Stack Engineering Academy',
  description:
    'Learn full-stack engineering: 28 tracks, 111 modules, 889 authored topics, practical exercises and 303 technical references.',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f7f9' },
    { media: '(prefers-color-scheme: dark)', color: '#1b1b21' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      data-wallpaper="aurora"
      suppressHydrationWarning
      className="dark"
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className={`${appSans.variable} ${appDisplay.variable} ${appMono.variable} antialiased overflow-hidden`}
      >
        <EditorialBackdrop />
        <ProgressStorageSync />
        {children}
      </body>
    </html>
  );
}
