import { notFound } from 'next/navigation';
import Properties from '@/components/Properties';
import { getAreaOptions, getPublicAreas, getPublicProperties } from '@/lib/catalogue-data';
import {
  areaPath, buildBreadcrumbSchema, buildCollectionSchema, canIndexArea,
  pageMetadata, propertyPath, serializeJsonLd,
} from '@/lib/seo';

export const revalidate = 300;

async function getAreaListing(params) {
  const { area: key } = await params;
  const areas = await getPublicAreas();
  if (!Object.hasOwn(areas, key)) notFound();

  const area = areas[key];
  const properties = await getPublicProperties(key);
  return { area, areas, properties, path: areaPath(key) };
}

export async function generateMetadata({ params }) {
  const { area, properties, path } = await getAreaListing(params);
  return pageMetadata({
    title: area.subAreas.length
      ? `Properties & Projects in ${area.displayName}`
      : `Properties in ${area.displayName}`,
    description: area.description || `Browse listings in ${area.displayName} and enquire with Pawan Buildhome.`,
    path,
    image: properties.find((property) => property.images.length)?.images[0],
    index: canIndexArea(area, properties.length > 0),
  });
}

export default async function ListingsPage({ params }) {
  const { area, areas, properties, path } = await getAreaListing(params);
  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Properties', path: '/properties' },
    { name: area.displayName, path },
  ]);

  const collection = buildCollectionSchema({
    name: `Properties in ${area.displayName}`,
    description: area.description,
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(collection) }} />
      <Properties areas={getAreaOptions(areas, area.key)} properties={properties} area={area.key} />
    </>
  );
}
