import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { getPublicSubArea } from '@/lib/catalogue-data';
import { contentImageUrl } from '@/lib/image-url.mjs';
import {
  areaPath, buildBreadcrumbSchema, buildWhatsAppUrl, canIndexSociety,
  extractCatalogueId, pageMetadata, serializeJsonLd, societyPath, subAreaPath,
} from '@/lib/seo';

export const revalidate = 300;

async function getSociety(params) {
  const { areaKey, subAreaId, societyId } = await params;
  const id = extractCatalogueId(societyId);
  if (id === null) notFound();
  const content = await getPublicSubArea(areaKey, subAreaId);
  const society = content?.subArea.societies.find((item) => Number(item.id) === id);
  if (!society) notFound();
  const { area, subArea } = content;

  return { area, subArea, society, subAreaId, societyId, path: societyPath(areaKey, subArea, society) };
}

export async function generateMetadata({ params }) {
  const { area, subArea, society, path } = await getSociety(params);
  return pageMetadata({
    title: `${society.name} in ${subArea.title}, ${area.displayName}`,
    description: society.description ||
      `View published project details for ${society.name} in ${subArea.title}, ${area.displayName}. Enquire with Pawan Buildhome.`,
    path,
    image: society.primaryDisplayImage,
    index: canIndexSociety(society),
  });
}

export default async function SocietyPage({ params }) {
  const { area, subArea, society, subAreaId, societyId, path } = await getSociety(params);
  if (path !== `/societies/${encodeURIComponent(area.key)}/${subAreaId}/${societyId}`) {
    permanentRedirect(path);
  }

  const location = `${subArea.title}, ${area.displayName}`;
  const areaUrl = areaPath(area.key);
  const subAreaUrl = subAreaPath(area.key, subArea);
  const parents = [
    { name: 'Home', path: '/' },
    { name: area.displayName, path: areaUrl },
    { name: subArea.title, path: subAreaUrl },
  ];
  const breadcrumbs = buildBreadcrumbSchema([...parents, { name: society.name, path }]);
  const photos = [...new Set([society.primaryGalleryImage, ...society.images].filter(Boolean))];
  const whatsapp = buildWhatsAppUrl(`Hi Pawan Buildhome, I’d like details about ${society.name} in ${location}.`);

  return (
    <section className="societies-page">
      <div className="container">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }} />
        <nav className="seo-breadcrumbs" aria-label="Breadcrumb">
          {parents.map((parent) => (
            <span key={parent.path}>
              <Link href={parent.path}>{parent.name}</Link>
              <span aria-hidden="true"> /</span>
            </span>
          ))}
          <span aria-current="page">{society.name}</span>
        </nav>
        <header className="section-title">
          <h1>{society.name}</h1>
          <p>{location}</p>
        </header>
        <div className="society-detail">
          <div>
            {society.description && <p className="property-description">{society.description}</p>}
            {society.amenities.length > 0 && (
              <section className="society-detail-section">
                <h2>Amenities &amp; features</h2>
                <ul className="neighbourhood-amenities">
                  {society.amenities.map((item, index) => <li key={index}>{item}</li>)}
                </ul>
              </section>
            )}
          </div>
          <div className="property-sidebar">
            <h2>Enquire about {society.name}</h2>
            <div className="neighbourhood-dialog-actions">
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-primary">WhatsApp enquiry</a>
              <Link href="/contact" className="btn btn-outline">Contact form</Link>
            </div>
          </div>
        </div>
        {photos.length > 0 && (
          <section className="society-detail-section">
            <h2>Project photos</h2>
            <div className="society-detail-photos">
              {photos.map((photo, index) => (
                <a key={photo} href={photo} target="_blank" rel="noopener noreferrer">
                  <img
                    src={contentImageUrl(photo, 900)}
                    alt={`${society.name} in ${subArea.title} – photo ${index + 1}`}
                    decoding="async"
                    loading={index === 0 ? 'eager' : 'lazy'}
                  />
                </a>
              ))}
            </div>
          </section>
        )}
        {society.mapImage && (
          <section className="society-detail-section">
            <h2>Location map</h2>
            <a className="neighbourhood-map-image society-detail-map" href={society.mapImage} target="_blank" rel="noopener noreferrer">
              <img
                src={contentImageUrl(society.mapImage, 1600)}
                alt={`Location map for ${society.name} in ${location}`}
                loading={photos.length ? 'lazy' : 'eager'}
                decoding="async"
              />
            </a>
          </section>
        )}
        <aside className="seo-related-strip">
          <h2>Explore {location}</h2>
          <div className="seo-chip-links">
            <Link className="seo-chip-link" href={subAreaUrl}>All projects in {subArea.title}</Link>
            <Link className="seo-chip-link" href={areaUrl}>Properties in {area.displayName}</Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
