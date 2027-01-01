import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const fira = localFont({ variable: '--font-fira', display: 'swap', src: [{ path: './fonts/fira-sans-latin-400-normal.woff2', weight: '400' }, { path: './fonts/fira-sans-latin-500-normal.woff2', weight: '500' }] });
export const metadata: Metadata = { title: { default: 'Tecto Mark client portal', template: '%s | Tecto Mark portal' }, description: 'Follow your project with Tecto Mark.' };
export const viewport: Viewport = { themeColor: [{ color: '#FFFDF1' }], width: 'device-width', initialScale: 1 };

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fira.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: 'try{localStorage.getItem("tm-theme")==="dark"&&document.documentElement.setAttribute("data-dark","")}catch(e){}' }} /></head>
      <body>{children}</body>
    </html>
  );
}
