import 'server-only';
import { cache } from 'react';
import { extractCatalogueId, extractObjectId } from './seo';

function serializeProperty(doc) {
  if (!doc) return null;
  const id = String(doc._id || doc.id || '');
  return {
    _id: id,
    id,
    title: doc.title || '',
    price: doc.price || '',
    location: doc.location || '',
    beds: typeof doc.beds === 'number' ? doc.beds : null,
    baths: typeof doc.baths === 'number' ? doc.baths : null,
    area: doc.area || '',
    areaKey: doc.areaKey || '',
    propertyType: doc.propertyType || 'residential',
    isPlot: Boolean(doc.isPlot),
    description: doc.description || '',
    images: Array.isArray(doc.images) ? doc.images.filter(Boolean) : [],
    links: doc.links
      ? {
          ...(doc.links.acres99 ? { acres99: doc.links.acres99 } : {}),
          ...(doc.links.magicbricks ? { magicbricks: doc.links.magicbricks } : {}),
        }
      : undefined,
    features: Array.isArray(doc.features) ? doc.features.filter(Boolean) : [],
    isActive: doc.isActive !== false,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
  };
}

function serializeSociety(society) {
  const images = Array.isArray(society.images) ? society.images.filter(Boolean) : [];
  const featuredIndex = Number.isInteger(society.featuredImageIndex) ? society.featuredImageIndex : 0;
  const primaryGalleryImage = images.length > 0 ? images[featuredIndex] || images[0] : null;
  const mapImage = society.mapImage || null;

  return {
    id: society.id,
    name: society.name || '',
    description: society.description || '',
    mapImage,
    images,
    amenities: Array.isArray(society.amenities) ? society.amenities.filter(Boolean) : [],
    primaryGalleryImage,
    primaryDisplayImage: primaryGalleryImage || mapImage,
  };
}

function serializeAreaRecord(key, area) {
  const subAreas = [...(area.subAreas || [])]
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((sub) => ({
      id: sub.id,
      title: sub.title || '',
      description: sub.description || '',
      image: sub.image && sub.image !== '/assets/map.webp' ? sub.image : null,
      mapImage: sub.mapImage || null,
      societies: [...(sub.societies || [])]
        .filter((s) => s.isActive !== false)
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .map(serializeSociety),
    }));

  return {
    key,
    displayName: area.displayName || area.name || key,
    description: area.description || '',
    subAreas,
  };
}

async function fetchFromUpstream(endpoint, { allowMissing = false } = {}) {
  const source = process.env.LANDING_CONTENT_API_URL.replace(/\/+$/, '');
  const response = await fetch(`${source}${endpoint}`, {
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(8000),
    headers: { Accept: 'application/json' },
  });
  if (allowMissing && response.status === 404) return null;
  if (!response.ok) throw new Error(`Catalogue request failed (${response.status})`);
  const result = await response.json();
  if (!result.success || !result.data) throw new Error('Invalid catalogue response');
  return result.data;
}

export const getPublicAreas = cache(async () => {
  if (process.env.LANDING_CONTENT_API_URL) {
    const data = await fetchFromUpstream('/areas');
    if (typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid areas response');
    const entries = Object.entries(data)
      .filter(([, area]) => area.isActive !== false)
      .map(([key, area]) => [key, serializeAreaRecord(key, area)]);
    return Object.fromEntries(entries);
  }

  const [{ connectDB }, { default: Area }] = await Promise.all([
    import('./db'),
    import('./models/Area'),
  ]);
  await connectDB();
  const areas = await Area.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean();
  return Object.fromEntries(areas.map((area) => [area.key, serializeAreaRecord(area.key, area)]));
});

export function getAreaOptions(areas, selectedKey) {
  return Object.fromEntries(Object.values(areas).map((area) => [
    area.key,
    {
      displayName: area.displayName,
      ...(area.key === selectedKey ? {
        description: area.description,
        subAreas: area.subAreas.map(({ id, title }) => ({ id, title })),
      } : {}),
    },
  ]));
}

export const getPublicProperties = cache(async (area = 'all', propertyType = 'all') => {
  const query = new URLSearchParams();
  if (area && area !== 'all') query.set('area', area);
  if (propertyType && propertyType !== 'all') query.set('propertyType', propertyType);

  if (process.env.LANDING_CONTENT_API_URL) {
    const data = await fetchFromUpstream(`/properties${query.size ? `?${query}` : ''}`);
    if (!Array.isArray(data)) throw new Error('Invalid properties response');
    return data.filter((p) => p.isActive !== false).map(serializeProperty);
  }

  const [{ connectDB }, { default: Property }] = await Promise.all([
    import('./db'),
    import('./models/Property'),
  ]);
  await connectDB();
  const filter = { isActive: true };
  if (query.has('area')) filter.areaKey = area;
  if (query.has('propertyType')) filter.propertyType = propertyType;

  const properties = await Property.find(filter).sort({ order: 1, createdAt: 1 }).lean();
  return properties.map(serializeProperty);
});

export const getPublicPropertyById = cache(async (idOrSlug) => {
  const id = extractObjectId(idOrSlug);
  if (!id) return null;

  if (process.env.LANDING_CONTENT_API_URL) {
    const property = await fetchFromUpstream(`/properties/${id}`, { allowMissing: true });
    return property?.isActive === false ? null : serializeProperty(property);
  }

  const [{ connectDB }, { default: Property }] = await Promise.all([
    import('./db'),
    import('./models/Property'),
  ]);
  await connectDB();
  const property = await Property.findOne({ _id: id, isActive: { $ne: false } }).lean();
  return serializeProperty(property);
});

export const getPublicSubArea = cache(async (areaKey, subAreaSegment) => {
  const id = extractCatalogueId(subAreaSegment);
  if (id === null) return null;

  const areas = await getPublicAreas();
  const area = Object.hasOwn(areas, areaKey) ? areas[areaKey] : null;
  const subArea = area?.subAreas.find((sub) => Number(sub.id) === id);
  return subArea ? { area, subArea } : null;
});
