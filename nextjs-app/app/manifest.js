import { SITE_INFO } from '@/lib/seo';

export default function manifest() {
  return {
    name: `${SITE_INFO.name} — NCR Real Estate`,
    short_name: SITE_INFO.name,
    description: SITE_INFO.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#faf8f1',
    theme_color: '#9b720b',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  };
}
