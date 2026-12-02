import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { getPublicProperties, getPublicSubArea } from '@/lib/catalogue-data';
import { contentImageUrl } from '@/lib/image-url.mjs';
import { findListingProject, projectDisplayName } from '@/lib/project-listings.mjs';
import {
  areaPath, buildBreadcrumbSchema, buildCollectionSchema, buildWhatsAppUrl, canIndexSociety,
  extractCatalogueId, pageMetadata, propertyPath, serializeJsonLd, societyPath, subAreaPath,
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
  const properties = await getPublicProperties(area.key);
  const listings = properties.filter((property) => findListingProject(area, property)?.society === society);

  return { area, subArea, society, subAreaId, societyId, listings, path: societyPath(areaKey, subArea, society) };
}

export async function generateMetadata({ params }) {
  const { area, subArea, society, listings, path } = await getSociety(params);
  const name = projectDisplayName(society, subArea);
  return pageMetadata({
    title: `${name} in ${subArea.title}, ${area.displayName}`,
    description: listings.length
      ? `Compare listings at ${name}, ${subArea.title}. See sizes, asking prices and photos on Pawan Buildhome.`
      : society.description || `Explore ${name} in ${subArea.title}, ${area.displayName} with Pawan Buildhome.`,
    path,
    image: society.primaryDisplayImage,
    index: canIndexSociety(society),
  });
}

export default async function SocietyPage({ params }) {
  const { area, subArea, society, subAreaId, societyId, listings, path } = await getSociety(params);
  if (path !== `/societies/${encodeURIComponent(area.key)}/${subAreaId}/${societyId}`) {
    permanentRedirect(path);
  }

  const location = `${subArea.title}, ${area.displayName}`;
  const name = projectDisplayName(society, subArea);
  const areaUrl = areaPath(area.key);
  const subAreaUrl = subAreaPath(area.key, subArea);
  const parents = [
    { name: 'Home', path: '/' },
    { name: area.displayName, path: areaUrl },
    { name: subArea.title, path: subAreaUrl },
  ];
  const breadcrumbs = buildBreadcrumbSchema([...parents, { name, path }]);
  const collection = listings.length && buildCollectionSchema({
    name: `${name} in ${location}`,
    description: society.description,
    path,
    items: listings.map((property) => ({
      name: [property.title, property.area].filter(Boolean).join(' – '),
      path: propertyPath(property),
      image: property.images[0],
    })),
  });
  const photos = [...new Set([society.primaryGalleryImage, ...society.images].filter(Boolean))];
  const whatsapp = buildWhatsAppUrl(`Hi Pawan Buildhome, I’d like details about ${society.name} in ${location}.`);

  return (
    <section className="societies-page">
      <div className="container">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }} />
        {collection ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(collection) }} /> : null}
        <nav className="seo-breadcrumbs" aria-label="Breadcrumb">
          {parents.map((parent) => (
            <span key={parent.path}>
              <Link href={parent.path}>{parent.name}</Link>
              <span aria-hidden="true"> /</span>
            </span>
          ))}
          <span aria-current="page">{name}</span>
        </nav>
        <header className="section-title">
          <h1>{name}</h1>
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
            <h2>Enquire about {name}</h2>
            <div className="neighbourhood-dialog-actions">
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-primary">WhatsApp enquiry</a>
              <Link href="/contact" className="btn btn-outline">Contact form</Link>
            </div>
          </div>
        </div>
        {listings.length > 0 && (
          <section className="society-detail-section">
            <h2>Listings in {name}</h2>
            <div className="catalogue-grid project-listings">
              {listings.map((property) => (
                <article className="catalogue-card" key={property.id}>
                  {property.images[0] && (
                    <div className="catalogue-image">
                      <Link href={propertyPath(property)} aria-label={`View ${property.area} ${property.title} in ${name}`}>
                        <img src={contentImageUrl(property.images[0], 900)} decoding="async" loading="lazy"
                          alt={`${property.area} listing in ${name}`} />
                      </Link>
                    </div>
                  )}
                  <h3><Link className="seo-chip-link" href={propertyPath(property)}>
                    {[property.area, property.title].filter(Boolean).join(' ')}
                  </Link></h3>
                  {property.price && <p className="catalogue-price">{property.price}</p>}
                </article>
              ))}
            </div>
          </section>
        )}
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
