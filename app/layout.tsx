import type { Metadata } from 'next';
import { Playfair_Display, Lora } from 'next/font/google';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

const lora = Lora({
  subsets: ['latin'],
  variable: '--font-lora',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: process.env.NEXT_PUBLIC_SITE_NAME ?? 'Dark Ink',
    template: `%s — ${process.env.NEXT_PUBLIC_SITE_NAME ?? 'Dark Ink'}`,
  },
  description: process.env.NEXT_PUBLIC_SITE_TAGLINE ?? 'Stories that leave a mark.',
  robots: { index: false, follow: false }, // keeps the site off search engines
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${lora.variable}`}>
      <body>{children}</body>
    </html>
  );
}
