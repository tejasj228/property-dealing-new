import { permanentRedirect } from 'next/navigation';
import ErrorBoundary from '@/components/ErrorBoundary';
import PropertyDetail from '@/components/PropertyDetail';
import { getPublicAreas, getPublicPropertyById } from '@/lib/catalogue-data';
import {
  buildBreadcrumbSchema,
  buildPropertySchema,
  ogImageUrl,
  propertyPath,
  serializeJsonLd,
} from '@/lib/seo';

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { id } = await params;
  const property = await getPublicPropertyById(id);

  if (!property) {
    return {
      title: 'Property Listing Unavailable',
      description: 'This property listing is no longer available. Browse active NCR properties at Pawan Buildhome.',
      robots: { index: false, follow: true },
    };
  }

  const areas = await getPublicAreas();
  const areaName =
    areas[property.areaKey]?.displayName ||
    areas[property.areaKey]?.name ||
    (property.areaKey || '').replaceAll('-', ' ');

  const typeLabel = property.propertyType === 'commercial' ? 'Commercial Property' : 'Residential Property';
  const specs = [
    property.beds > 0 ? `${property.beds} BHK` : null,
    property.area || null,
    property.price || null,
  ]
    .filter(Boolean)
    .join(' · ');

  const title = `${property.title}${property.location ? ` in ${property.location}` : areaName ? ` in ${areaName}` : ''}${property.price ? ` (${property.price})` : ''}`;
  const description = (
    property.description ||
    `${typeLabel} for sale in ${property.location || areaName || 'NCR'}. ${specs}. Contact Pawan Buildhome on +91-9811186086 for details and site visit.`
  ).slice(0, 160);

  const canonical = propertyPath(property);
  const previewImage = property.images?.[0] ? ogImageUrl(property.images[0]) : null;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'website',
      ...(previewImage
        ? {
            images: [
              {
                url: previewImage,
                width: 1200,
                height: 630,
                alt: `${property.title} — ${property.location || areaName || 'Pawan Buildhome'}`,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(previewImage ? { images: [previewImage] } : {}),
    },
  };
}

export default async function PropertyDetailPage({ params }) {
  const { id } = await params;
  const [property, areas] = await Promise.all([
    getPublicPropertyById(id),
    getPublicAreas(),
  ]);

  if (property) {
    const canonical = propertyPath(property);
    const expectedSegment = decodeURIComponent(canonical.replace(/^\/property\//, ''));
    const currentSegment = decodeURIComponent(id || '');
    if (expectedSegment && currentSegment !== expectedSegment) {
      permanentRedirect(canonical);
    }
  }

  const areaName = property
    ? areas[property.areaKey]?.displayName ||
      areas[property.areaKey]?.name ||
      (property.areaKey || '').replaceAll('-', ' ')
    : '';

  const canonical = property ? propertyPath(property) : `/property/${encodeURIComponent(id || '')}`;

  const breadcrumbs = property
    ? buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Properties', path: '/properties' },
        ...(property.areaKey
          ? [{ name: areaName || property.areaKey, path: `/listings/${encodeURIComponent(property.areaKey)}` }]
          : []),
        { name: property.title, path: canonical },
      ])
    : null;

  const listingSchema = property ? buildPropertySchema(property, areaName, canonical) : null;

  return (
    <ErrorBoundary>
      {breadcrumbs && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }}
        />
      )}
      {listingSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(listingSchema) }}
        />
      )}
      <PropertyDetail initialProperty={property} initialAreaName={areaName} />
    </ErrorBoundary>
  );
}
