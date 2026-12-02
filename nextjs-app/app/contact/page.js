import ErrorBoundary from '@/components/ErrorBoundary';
import Contact from '@/components/Contact';
import { absoluteUrl, buildBreadcrumbSchema, serializeJsonLd, SITE_INFO } from '@/lib/seo';

export const metadata = {
  title: 'Contact Pawan Buildhome — Noida Sector 76 & Greater Noida Offices',
  description:
    'Visit Pawan Buildhome in Sector 76 Noida or Gaur Yamuna City Sector 19 (Yamuna Expressway, Greater Noida), or call +91-9811186086 to schedule a property site visit.',
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    title: 'Contact Pawan Buildhome — Noida & Greater Noida Real Estate Offices',
    description:
      'Get in touch for residential plots, apartments, and commercial property enquiries across Noida, Greater Noida, and Yamuna Expressway.',
    url: '/contact',
    type: 'website',
  },
};

export default function ContactPage() {
  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Contact Us', path: '/contact' },
  ]);

  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: `Contact ${SITE_INFO.name}`,
    url: absoluteUrl('/contact'),
    description: metadata.description,
    mainEntity: { '@id': `${absoluteUrl('/')}#organization` },
  };

  return (
    <ErrorBoundary>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(contactSchema) }}
      />
      <Contact />
    </ErrorBoundary>
  );
}
