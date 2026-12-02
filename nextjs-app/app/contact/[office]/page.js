import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  absoluteUrl, buildBreadcrumbSchema, officePath, pageMetadata, serializeJsonLd, SITE_INFO,
} from '@/lib/seo';

export function generateStaticParams() {
  return SITE_INFO.offices.map((office) => ({ office: office.slug }));
}

async function getOffice(params) {
  const { office: slug } = await params;
  const office = SITE_INFO.offices.find((item) => item.slug === slug);
  if (!office) notFound();
  return office;
}

export async function generateMetadata({ params }) {
  const office = await getOffice(params);
  return pageMetadata({
    title: `Real Estate Office in ${office.location}`,
    description: `Visit Pawan Buildhome at ${office.streetAddress}, ${office.addressLocality}. View office hours, directions and contact details.`,
    path: officePath(office),
  });
}

export default async function OfficePage({ params }) {
  const office = await getOffice(params);
  const path = officePath(office);
  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Contact', path: '/contact' },
    { name: office.shortName, path },
  ]);
  const contactPage = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: office.name,
    url: absoluteUrl(path),
    mainEntity: { '@id': absoluteUrl(`/#${office.id}`) },
  };

  return (
    <section className="contact-page">
      <div className="container">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(contactPage) }} />
        <nav className="seo-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/contact">Contact</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{office.shortName}</span>
        </nav>
        <header className="section-title">
          <h1>Pawan Buildhome in {office.location}</h1>
          <p>Visit our real estate office to discuss properties or arrange a site visit.</p>
        </header>
        <div className="society-detail">
          <div>
            <h2>Office address</h2>
            <address className="property-description">
              {office.streetAddress}<br />
              {office.addressLocality}, {office.addressRegion} {office.postalCode}
            </address>
          </div>
          <div className="property-sidebar">
            <h2>Visiting hours</h2>
            <p>{SITE_INFO.visitingHours}</p>
            <div className="contact-actions">
              <a className="btn btn-primary" href={office.mapsUrl} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
              <a className="btn btn-outline" href={`tel:${SITE_INFO.primaryPhoneHref}`}>Call {SITE_INFO.primaryPhone}</a>
            </div>
          </div>
        </div>
        <aside className="seo-related-strip">
          <div className="seo-chip-links">
            <Link className="seo-chip-link" href="/properties">Browse properties</Link>
            <Link className="seo-chip-link" href="/contact#contact-enquiry">Send an enquiry</Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
