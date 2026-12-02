import ErrorBoundary from '@/components/ErrorBoundary';
import LandingPage from '@/components/landing/LandingPage';
import { getLandingData } from '@/lib/landing-data';
import { HOME_FAQS, SITE_INFO, buildFaqSchema, serializeJsonLd } from '@/lib/seo';

export const revalidate = 300;

export const metadata = {
  title: `${SITE_INFO.name} — ${SITE_INFO.tagline}`,
  description: SITE_INFO.description,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: `${SITE_INFO.name} — ${SITE_INFO.tagline}`,
    description: SITE_INFO.description,
    url: '/',
    type: 'website',
  },
};

export default async function HomePage() {
  const content = await getLandingData();
  const faqSchema = buildFaqSchema(HOME_FAQS);

  return (
    <ErrorBoundary>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
      />
      <LandingPage content={content} />
    </ErrorBoundary>
  );
}
