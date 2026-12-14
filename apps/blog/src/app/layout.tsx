import { Button } from '@repo/ui/components/button';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import Link from 'next/link';

import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  adjustFontFallback: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  // Include the /blog basePath so relative metadata URLs keep it
  metadataBase: new URL(
    process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}/blog`
      : 'http://localhost:3001/blog'
  ),
  title: {
    template: '%s | VAF Blog',
    default: 'Vercel Academy Foundation - Blog',
  },
  description: 'Articles and tutorials from the VAF team',
  openGraph: {
    siteName: 'VAF Blog',
    locale: 'en_US',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html className={`${inter.variable} ${jetbrainsMono.variable}`} lang="en">
      <body className="min-h-screen bg-black font-sans text-white antialiased">
        <header className="border-white/15 border-b bg-black">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
            <div className="flex items-center gap-6">
              <a
                aria-label="ACME Home"
                className="inline-flex items-center gap-2.5 text-white transition hover:opacity-80"
                href="/"
              >
                <svg
                  aria-hidden="true"
                  className="size-4 shrink-0 fill-white"
                  viewBox="0 0 76 65"
                >
                  <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" />
                </svg>
                <span className="font-medium text-sm tracking-tight">ACME</span>
              </a>

              <nav
                aria-label="Primary"
                className="hidden items-center gap-5 text-sm sm:flex"
              >
                <a
                  className="text-white transition hover:text-[#3172FF]"
                  href="/"
                >
                  Labs
                </a>
                <a
                  className="text-white transition hover:text-[#3172FF]"
                  href="/products"
                >
                  Products
                </a>
                <a
                  className="text-white transition hover:text-[#3172FF]"
                  href="/gallery"
                >
                  Gallery
                </a>
                <Link className="font-medium text-white" href="/">
                  Blog
                </Link>
              </nav>
            </div>

            <div className="flex items-center gap-2.5">
              <Button asChild size="sm" variant="outline-white">
                <a href="/contact">Contact</a>
              </Button>
              <Button asChild size="sm" variant="brand">
                <a href="/">Playground</a>
              </Button>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-6 py-10">{children}</div>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
