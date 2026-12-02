import ErrorBoundary from '@/components/ErrorBoundary';
import LandingPage from '@/components/landing/LandingPage';
import { getLandingData } from '@/lib/landing-data';
import { getProjectGuide } from '@/lib/project-guides.mjs';
import { HOME_FAQS, SITE_INFO, buildFaqSchema, serializeJsonLd, societyPath } from '@/lib/seo';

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
  const projectGuides = content.areas.flatMap((area) => area.subAreas.flatMap((subArea) =>
    subArea.societies.flatMap((society) => {
      const guide = getProjectGuide(area.key, subArea.id, society.id);
      return guide ? [{ title: guide.title, href: societyPath(area.key, subArea, society) }] : [];
    })
  ));

  return (
    <ErrorBoundary>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
      />
      <LandingPage content={content} projectGuides={projectGuides} />
    </ErrorBoundary>
  );
}
