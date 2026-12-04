import Properties from '@/components/Properties';
import { getAreaOptions, getPublicAreas, getPublicProperties } from '@/lib/catalogue-data';
import {
  areaPath, buildBreadcrumbSchema, buildCollectionSchema,
  pageMetadata, propertyPath, serializeJsonLd,
} from '@/lib/seo';

function firstValue(value) {
  return Array.isArray(value) ? value[0] : value;
}

async function getSelection(searchParams) {
  const [query, areas] = await Promise.all([searchParams, getPublicAreas()]);
  const key = firstValue(query?.area);
  const area = Object.hasOwn(areas, key) ? areas[key] : null;
  const requestedType = firstValue(query?.propertyType);
  const type = ['residential', 'commercial'].includes(requestedType) ? requestedType : 'all';
  return { area, areas, type, path: area ? areaPath(area.key) : '/properties' };
}

export async function catalogueMetadata({ searchParams }) {
  const { area, type, path } = await getSelection(searchParams);
  const label = type === 'residential' ? 'Residential Properties' : type === 'commercial' ? 'Commercial Properties' : 'Properties';
  return pageMetadata({
    title: `${label} in ${area?.displayName || 'Noida, Greater Noida & Yamuna Expressway'}`,
    description: area?.description || 'Browse plots, apartments and commercial properties currently listed with Pawan Buildhome.',
    path,
  });
}

export default async function PropertiesPage({ searchParams }) {
  const selection = getSelection(searchParams);
  // The unfiltered catalogue can load both data sources concurrently.
  const allProperties = searchParams == null ? getPublicProperties() : null;
  const { area, areas, type, path } = await selection;
  const properties = await (allProperties || getPublicProperties(area?.key, type));
  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Properties', path: '/properties' },
    ...(area ? [{ name: area.displayName, path }] : []),
  ]);
  const collection = buildCollectionSchema({
    name: area ? `Properties in ${area.displayName}` : 'Properties in NCR',
    description: area?.description || 'Browse the Pawan Buildhome property catalogue.',
    path,
    items: properties.map((property) => ({
      name: property.title,
      path: propertyPath(property),
      image: property.images[0],
    })),
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }} />
      <link rel="preconnect" href="https://res.cloudinary.com" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(collection) }} />
      <Properties areas={getAreaOptions(areas, area?.key)} properties={properties.map(({ description, features, links, createdAt, updatedAt, ...card }) => card)} area={area?.key} type={type} />
    </>
  );
}
