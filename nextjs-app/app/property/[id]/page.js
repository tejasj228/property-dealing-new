import { notFound, permanentRedirect } from 'next/navigation';
import PropertyDetail from '@/components/PropertyDetail';
import { getPublicAreas, getPublicPropertyById } from '@/lib/catalogue-data';
import {
  areaPath, buildBreadcrumbSchema, buildPropertySchema,
  pageMetadata, propertyPath, serializeJsonLd,
} from '@/lib/seo';

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { id } = await params;
  const property = await getPublicPropertyById(id);
  if (!property) notFound();

  const { title, location, area, price, beds, propertyType, isPlot } = property;
  const appendLocation = location && !title.toLowerCase().includes(location.toLowerCase());
  const typeLabel = `${propertyType === 'commercial' ? 'Commercial' : 'Residential'} ${isPlot ? 'plot' : 'property'}`;
  const details = [beds > 0 ? `${beds} BHK` : null, area, price].filter(Boolean);
  return pageMetadata({
    title: appendLocation ? `${title} in ${location}` : title,
    description: property.description ||
      [location ? `${typeLabel} in ${location}` : typeLabel, ...details, 'Enquire with Pawan Buildhome'].join(' · '),
    path: propertyPath(property),
    image: property.images[0],
  });
}

export default async function PropertyDetailPage({ params }) {
  const { id } = await params;
  const property = await getPublicPropertyById(id);
  if (!property) notFound();

  const path = propertyPath(property);
  if (id !== path.split('/').at(-1)) permanentRedirect(path);

  const areas = await getPublicAreas();
  const area = Object.hasOwn(areas, property.areaKey) ? areas[property.areaKey] : null;
  const areaUrl = area ? areaPath(area.key) : null;
  const areaName = area?.displayName || property.areaKey.replaceAll('-', ' ');
  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Properties', path: '/properties' },
    ...(area ? [{ name: areaName, path: areaUrl }] : []),
    { name: property.title, path },
  ]);
  const listing = buildPropertySchema(property, areaName, path);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(listing) }} />
      <PropertyDetail key={property.id} property={property} areaName={areaName} areaUrl={areaUrl} />
    </>
  );
}
