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

function normalizeParam(value) {
  return Array.isArray(value) ? value[0] : value || '';
}

export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  const area = normalizeParam(sp?.area) || 'all';
  const rawType = normalizeParam(sp?.propertyType);
  const type = ['residential', 'commercial'].includes(rawType) ? rawType : 'all';

  const areas = await getPublicAreas();
  const areaObj = area !== 'all' ? areas[area] : null;
  const areaName = areaObj?.displayName || areaObj?.name || (area !== 'all' ? area.replaceAll('-', ' ') : 'NCR');

  const typeLabel = type === 'residential' ? 'Residential' : type === 'commercial' ? 'Commercial' : '';
  const title =
    area !== 'all'
      ? `${typeLabel ? `${typeLabel} ` : ''}Properties in ${areaName} — Plots, Flats & Shops`
      : type !== 'all'
        ? `${typeLabel} Properties in Noida, Greater Noida & Yamuna Expressway`
        : 'Properties for Sale in Noida, Greater Noida & Yamuna Expressway';

  const description =
    area !== 'all'
      ? `Browse verified ${typeLabel ? `${typeLabel.toLowerCase()} ` : ''}properties, plots, apartments, and commercial spaces in ${areaName} with Pawan Buildhome.`
      : `Explore curated ${typeLabel ? `${typeLabel.toLowerCase()} ` : 'residential and commercial '}properties across Noida Sector 76, Greater Noida, Gaur Yamuna City, and the Yamuna Expressway corridor.`;

  const canonical =
    area !== 'all' && type === 'all'
      ? `/listings/${encodeURIComponent(area)}`
      : '/properties';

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

function PropertiesFallback() {
  return (
    <div style={{ textAlign: 'center', padding: '100px 20px' }}>
      <div className="loading-spinner" style={{ margin: '0 auto 20px' }}></div>
      <p>Loading properties...</p>
    </div>
  );
}

export default async function PropertiesPage({ searchParams }) {
  const sp = await searchParams;
  const area = normalizeParam(sp?.area) || 'all';
  const rawType = normalizeParam(sp?.propertyType);
  const type = ['residential', 'commercial'].includes(rawType) ? rawType : 'all';

  const [areas, properties] = await Promise.all([
    getPublicAreas(),
    getPublicProperties(area, type),
  ]);

  const areaName = area !== 'all' ? areas[area]?.displayName || areas[area]?.name || area.replaceAll('-', ' ') : null;

  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Properties', path: '/properties' },
    ...(areaName ? [{ name: areaName, path: `/listings/${encodeURIComponent(area)}` }] : []),
  ]);

  const collectionSchema = buildCollectionSchema({
    name: areaName ? `Properties in ${areaName}` : 'Properties in NCR — Pawan Buildhome',
    description: 'Verified residential and commercial properties across Noida, Greater Noida, and Yamuna Expressway.',
    path: area !== 'all' ? `/listings/${encodeURIComponent(area)}` : '/properties',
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
      <Suspense fallback={<PropertiesFallback />}>
        <Properties
          initialAreas={areas}
          initialProperties={properties}
          initialArea={area}
          initialType={type}
        />
      </Suspense>
    </ErrorBoundary>
  );
}
