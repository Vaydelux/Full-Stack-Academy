import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { ProgressStorageSync } from '@/components/course/ProgressStorageSync';
import { IosWallpaperBackdrop } from '@/components/ui/IosWallpaperBackdrop';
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

const THEME_INIT_SCRIPT =
  "(function(){try{var d=document.documentElement,w='aurora',t='system',ui=null,v1=null;try{ui=JSON.parse(localStorage.getItem('fullstack-academy-ui-v1')||'null')}catch(e){}if(ui&&typeof ui==='object'){if(ui.wallpaper==='aurora'||ui.wallpaper==='ocean'||ui.wallpaper==='sunset'||ui.wallpaper==='sage'||ui.wallpaper==='titanium')w=ui.wallpaper;if(ui.themeMode==='light'||ui.themeMode==='dark'||ui.themeMode==='system')t=ui.themeMode;}else{try{v1=JSON.parse(localStorage.getItem('fullstack-academy-v1')||'null')}catch(e){}if(v1&&typeof v1==='object'&&(v1.theme==='light'||v1.theme==='dark'))t=v1.theme;}var r=t==='system'?(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):t;d.classList.toggle('dark',r==='dark');d.classList.toggle('light',r==='light');d.dataset.wallpaper=w;d.style.colorScheme=r;}catch(e){}})();";

export const metadata: Metadata = {
  metadataBase: getPublicOrigin() ? new URL(getPublicOrigin()!) : undefined,
  title: 'Full-Stack Engineering Academy',
  description:
    'Learn full-stack engineering: 28 tracks, 111 modules, 889 authored topics, practical exercises and 303 technical references.',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ecf2fa' },
    { media: '(prefers-color-scheme: dark)', color: '#070b18' },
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
      data-wallpaper="aurora"
      suppressHydrationWarning
      className="dark"
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className={`${appSans.variable} ${appMono.variable} antialiased overflow-hidden`}
      >
        <IosWallpaperBackdrop />
        <ProgressStorageSync />
        {children}
      </body>
    </html>
  );
}
