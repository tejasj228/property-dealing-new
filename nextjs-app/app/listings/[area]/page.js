import { Suspense } from 'react';
import ErrorBoundary from '@/components/ErrorBoundary';
import Properties from '@/components/Properties';
import { getPublicAreas, getPublicProperties } from '@/lib/catalogue-data';
import {
  buildBreadcrumbSchema,
  buildCollectionSchema,
  propertyPath,
  serializeJsonLd,
} from '@/lib/seo';

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { area } = await params;
  const decodedArea = decodeURIComponent(area || '');
  const areas = await getPublicAreas();
  const areaObj = areas[decodedArea];
  const areaName = areaObj?.displayName || areaObj?.name || decodedArea.replaceAll('-', ' ');

  const title = `Properties in ${areaName} — Plots, Flats & Commercial Spaces`;
  const description =
    areaObj?.description ||
    `Explore residential plots, apartments, and commercial properties in ${areaName} with trusted local guidance from Pawan Buildhome.`;
  const canonical = `/listings/${encodeURIComponent(decodedArea)}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'website',
    },
    twitter: {
      title,
      description,
    },
  };
}

export default async function ListingsPage({ params }) {
  const { area } = await params;
  const decodedArea = decodeURIComponent(area || '');

  const [areas, properties] = await Promise.all([
    getPublicAreas(),
    getPublicProperties(decodedArea, 'all'),
  ]);

  const areaObj = areas[decodedArea];
  const areaName = areaObj?.displayName || areaObj?.name || decodedArea.replaceAll('-', ' ');
  const canonical = `/listings/${encodeURIComponent(decodedArea)}`;

  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Properties', path: '/properties' },
    { name: areaName, path: canonical },
  ]);

  const collectionSchema = buildCollectionSchema({
    name: `Properties in ${areaName}`,
    description:
      areaObj?.description ||
      `Verified residential and commercial listings in ${areaName} by Pawan Buildhome.`,
    path: canonical,
    items: properties.map((p) => ({
      name: p.title,
      path: propertyPath(p),
      image: p.images?.[0],
    })),
  });

  return (
    <ErrorBoundary>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(collectionSchema) }}
      />
      <Suspense fallback={<div style={{ textAlign: 'center', padding: '100px 20px' }}>Loading...</div>}>
        <Properties
          initialAreas={areas}
          initialProperties={properties}
          initialArea={decodedArea}
          initialType="all"
        />
      </Suspense>
    </ErrorBoundary>
  );
}
