import './globals.css';
import localFont from 'next/font/local';
import Script from 'next/script';
import '@/components/Interactions.css';
import SiteChrome from '@/components/SiteChrome';
import { Analytics } from '@vercel/analytics/react';
import { SITE_INFO, buildOrganizationSchema, getSiteUrl, serializeJsonLd } from '@/lib/seo';

const manrope = localFont({
  src: '../public/fonts/manrope/Manrope-Variable.woff2',
  display: 'swap',
  variable: '--font-manrope',
});

const siteUrl = getSiteUrl();
const gaId = process.env.NEXT_PUBLIC_GA_ID?.trim();
const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#faf8f1' },
    { media: '(prefers-color-scheme: dark)', color: '#191916' },
  ],
};

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE_INFO.name} — ${SITE_INFO.tagline}`,
    template: `%s | ${SITE_INFO.name}`,
  },
  description: SITE_INFO.description,
  applicationName: SITE_INFO.name,
  authors: [{ name: SITE_INFO.name, url: siteUrl }],
  creator: SITE_INFO.name,
  publisher: SITE_INFO.name,
  category: 'Real Estate',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/',
    siteName: SITE_INFO.name,
    title: `${SITE_INFO.name} — ${SITE_INFO.tagline}`,
    description: SITE_INFO.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_INFO.name} — ${SITE_INFO.tagline}`,
    description: SITE_INFO.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  ...(googleVerification ? { verification: { google: googleVerification } } : {}),
};

export default function RootLayout({ children }) {
  const organizationJsonLd = buildOrganizationSchema();

  return (
    <html lang="en-IN">
      <body className={manrope.variable}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationJsonLd) }}
        />
        <SiteChrome>{children}</SiteChrome>
        <Analytics />
        {gaId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
