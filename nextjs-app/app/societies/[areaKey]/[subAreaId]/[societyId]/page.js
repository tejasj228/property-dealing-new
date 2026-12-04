import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { getPublicProperties, getPublicSubArea } from '@/lib/catalogue-data';
import { contentImageUrl } from '@/lib/image-url.mjs';
import { getProjectGuide } from '@/lib/project-guides.mjs';
import { findListingProject, projectDisplayName } from '@/lib/project-listings.mjs';
import {
  areaPath, buildBreadcrumbSchema, buildCollectionSchema, buildWhatsAppUrl, canIndexSociety,
  extractCatalogueId, getPlotComparison, officePath, pageMetadata, propertyPath, serializeJsonLd,
  SITE_INFO, societyPath, subAreaPath,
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
  const guide = getProjectGuide(area.key, subArea.id, society.id);

  return { area, subArea, society, subAreaId, societyId, listings, guide, path: societyPath(areaKey, subArea, society) };
}

export async function generateMetadata({ params }) {
  const { area, subArea, society, listings, guide, path } = await getSociety(params);
  const name = projectDisplayName(society, subArea);
  const title = guide
    ? `${guide.title}${listings.length ? ' for Sale' : ''} in ${guide.searchLocation}`
    : `${name} in ${subArea.title}, ${area.displayName}`;
  return pageMetadata({
    title,
    description: guide ? (listings.length ? guide.description : guide.intro) : (listings.length
      ? `Compare listings at ${name}, ${subArea.title}. See sizes, asking prices and photos on Pawan Buildhome.`
      : society.description || `Explore ${name} in ${subArea.title}, ${area.displayName} with Pawan Buildhome.`),
    path,
    image: society.primaryDisplayImage,
    index: Boolean(guide) || canIndexSociety(society),
  });
}

function ComparePlots({ listings }) {
  return (
    <section id="compare-plots" className="society-detail-section project-comparison">
      <h2>Compare listed plots and asking prices</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Plot size</th>
            <th scope="col">Asking price</th>
            <th scope="col">Est. per sq yd</th>
          </tr>
        </thead>
        <tbody>
          {listings.map((property) => {
            const { size, price, rate } = getPlotComparison(property);
            return (
              <tr key={property.id}>
                <th scope="row">
                  <Link href={propertyPath(property)} aria-label={`View ${size || property.title}${price ? ` listed at ${price}` : ''}`}>
                    {property.images[0] && <img src={contentImageUrl(property.images[0], 160)} alt="" width="54" height="42" loading="lazy" decoding="async" />}
                    <span>{size || 'View plot'}</span>
                  </Link>
                </th>
                <td>{price || 'On request'}</td>
                <td>{rate || '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="property-description">Rates use each listing’s asking price and stated plot area. Open the listing for more photos and enquire for current availability and a full quote.</p>
    </section>
  );
}

function ProjectVisitGuide({ guide }) {
  const office = SITE_INFO.offices.find((item) => item.id === guide.officeId);
  return (
    <section className="society-detail-section project-visit-guide">
      <h2>Before you visit or make an offer</h2>
      <p className="property-description">Buyer guide by <Link href="/contact#about-the-team">Pawan Buildhome</Link>.</p>
      <ol>
        {guide.visitChecklist.map((item) => (
          <li key={item.label}><strong>{item.label}</strong><p className="property-description">{item.text}</p></li>
        ))}
      </ol>
      <p className="property-description">Gaurs lists the project registration as <strong>{guide.registration}</strong>. Use that number on the UP RERA portal to look up the registration.</p>
      <div className="seo-chip-links">
        <a className="seo-chip-link" href={guide.developerUrl} target="_blank" rel="noopener noreferrer">Gaurs project details</a>
        <a className="seo-chip-link" href={guide.layoutUrl} target="_blank" rel="noopener noreferrer">Developer’s plot layout</a>
        <a className="seo-chip-link" href="https://www.up-rera.in/verify" target="_blank" rel="noopener noreferrer">UP RERA lookup</a>
        {office && <Link className="seo-chip-link" href={officePath(office)}>Directions to our {office.shortName}</Link>}
      </div>
    </section>
  );
}

export default async function SocietyPage({ params }) {
  const { area, subArea, society, subAreaId, societyId, listings, guide, path } = await getSociety(params);
  if (path !== `/societies/${encodeURIComponent(area.key)}/${subAreaId}/${societyId}`) {
    permanentRedirect(path);
  }

  const location = guide?.location || `${subArea.title}, ${area.displayName}`;
  const name = guide?.title || projectDisplayName(society, subArea);
  const overview = guide?.intro || society.description;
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
    description: overview,
    path,
    items: listings.map((property) => ({
      name: [property.title, property.area].filter(Boolean).join(' – '),
      path: propertyPath(property),
      image: property.images[0],
    })),
  });
  const photos = [...new Set([society.primaryGalleryImage, ...society.images].filter(Boolean))];
  const whatsapp = buildWhatsAppUrl(`Hi Pawan Buildhome, I’d like to check availability and arrange a site visit for ${name} in ${location}.`);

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
            {overview && <p className="property-description">{overview}</p>}
            {guide && listings.length > 0 && (
              <a href="#compare-plots" className="seo-chip-link project-compare-link">Compare plot sizes and prices</a>
            )}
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
        {guide && listings.length > 0 && <ComparePlots listings={listings} />}
        {!guide && listings.length > 0 && (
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
        {guide && <ProjectVisitGuide guide={guide} />}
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
