import 'server-only';
import { cache } from 'react';
import { extractObjectId } from './seo';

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
    order: typeof doc.order === 'number' ? doc.order : 0,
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
    contact: society.contact
      ? {
          ...(society.contact.phone ? { phone: society.contact.phone } : {}),
          ...(society.contact.email ? { email: society.contact.email } : {}),
        }
      : undefined,
    order: typeof society.order === 'number' ? society.order : 0,
    isActive: society.isActive !== false,
    featuredImageIndex: featuredIndex,
    galleryImageCount: images.length,
    hasGallery: images.length > 0,
    primaryGalleryImage,
    hasMapImage: Boolean(mapImage),
    totalImages: images.length + (mapImage ? 1 : 0),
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
      image: sub.image || '/assets/map.webp',
      mapImage: sub.mapImage || null,
      order: typeof sub.order === 'number' ? sub.order : 0,
      societies: [...(sub.societies || [])]
        .filter((s) => s.isActive !== false)
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .map(serializeSociety),
    }));

  return {
    key,
    name: area.name || key,
    displayName: area.displayName || area.name || key,
    description: area.description || '',
    order: typeof area.order === 'number' ? area.order : 0,
    subAreas,
    updatedAt: area.updatedAt ? new Date(area.updatedAt).toISOString() : null,
  };
}

async function fetchFromUpstream(endpoint) {
  const source = process.env.LANDING_CONTENT_API_URL?.replace(/\/+$/, '');
  if (!source) return null;
  const response = await fetch(`${source}${endpoint}`, {
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(8000),
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) return { ok: false, status: response.status, data: null };
  const result = await response.json();
  if (!result.success) return { ok: false, status: response.status, data: null };
  return { ok: true, status: response.status, data: result.data };
}

export const getPublicAreas = cache(async () => {
  try {
    const upstream = await fetchFromUpstream('/areas');
    if (upstream) {
      if (!upstream.ok || !upstream.data) return {};
      const entries = Object.entries(upstream.data).map(([key, area]) => [key, serializeAreaRecord(key, area)]);
      return Object.fromEntries(entries);
    }

    const [{ connectDB }, { default: Area }] = await Promise.all([
      import('./db'),
      import('./models/Area'),
    ]);
    await connectDB();
    const areas = await Area.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean();
    return Object.fromEntries(areas.map((area) => [area.key, serializeAreaRecord(area.key, area)]));
  } catch {
    return {};
  }
});

export const getPublicProperties = cache(async (area = 'all', propertyType = 'all') => {
  try {
    const query = new URLSearchParams();
    if (area && area !== 'all') query.set('area', area);
    if (propertyType && propertyType !== 'all') query.set('propertyType', propertyType);

    const upstream = await fetchFromUpstream(`/properties${query.size ? `?${query}` : ''}`);
    if (upstream) {
      if (!upstream.ok || !Array.isArray(upstream.data)) return [];
      return upstream.data.filter((p) => p.isActive !== false).map(serializeProperty);
    }

    const [{ connectDB }, { default: Property }] = await Promise.all([
      import('./db'),
      import('./models/Property'),
    ]);
    await connectDB();
    const filter = { isActive: true };
    if (area && area !== 'all') filter.areaKey = area;
    if (propertyType && propertyType !== 'all') filter.propertyType = propertyType;

    const properties = await Property.find(filter).sort({ order: 1, createdAt: 1 }).lean();
    return properties.map(serializeProperty);
  } catch {
    return [];
  }
});

export const getPublicPropertyById = cache(async (idOrSlug) => {
  const id = extractObjectId(idOrSlug);
  if (!id) return null;

  try {
    const upstream = await fetchFromUpstream(`/properties/${encodeURIComponent(id)}`);
    if (upstream) {
      if (!upstream.ok || !upstream.data) return null;
      return serializeProperty(upstream.data);
    }

    const [{ connectDB }, { default: Property }] = await Promise.all([
      import('./db'),
      import('./models/Property'),
    ]);
    await connectDB();
    const property = await Property.findById(id).lean();
    return serializeProperty(property);
  } catch {
    return null;
  }
});

export const getPublicSubAreaSocieties = cache(async (areaKey, subAreaId) => {
  if (!areaKey || subAreaId === undefined || subAreaId === null) return null;
  const numericSubId = Number.parseInt(String(subAreaId), 10);
  if (!Number.isFinite(numericSubId)) return null;

  try {
    const upstream = await fetchFromUpstream(
      `/societies/${encodeURIComponent(areaKey)}/${encodeURIComponent(String(numericSubId))}`
    );
    if (upstream) {
      if (!upstream.ok || !upstream.data) return null;
      const societies = (upstream.data.societies || [])
        .filter((s) => s.isActive !== false)
        .map(serializeSociety);
      return {
        areaKey,
        subAreaId: numericSubId,
        areaName: upstream.data.areaName || areaKey,
        subAreaName: upstream.data.subAreaName || '',
        subAreaDescription: upstream.data.subAreaDescription || '',
        societies,
        mapSliderImages: upstream.data.mapSliderImages || [],
        galleryImages: upstream.data.galleryImages || [],
        statistics: upstream.data.statistics || { totalSocieties: societies.length },
      };
    }

    const [{ connectDB }, { default: Area }] = await Promise.all([
      import('./db'),
      import('./models/Area'),
    ]);
    await connectDB();
    const area = await Area.findOne({ key: areaKey }).lean();
    if (!area) return null;

    const subArea = (area.subAreas || []).find((sa) => sa.id === numericSubId);
    if (!subArea) return null;

    const societies = [...(subArea.societies || [])]
      .filter((s) => s.isActive !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map(serializeSociety);

    const mapSliderImages = societies
      .filter((s) => s.mapImage)
      .map((s) => ({
        imageUrl: s.mapImage,
        societyName: s.name,
        societyId: s.id,
        type: 'map',
        description: `${s.name} - Location Map`,
      }));

    const galleryImages = [];
    societies.forEach((society) => {
      society.images.forEach((image, index) => {
        galleryImages.push({
          imageUrl: image,
          societyName: society.name,
          societyId: society.id,
          imageIndex: index,
          type: 'gallery',
          description: `${society.name} - Gallery Image ${index + 1}`,
        });
      });
    });

    return {
      areaKey: area.key,
      subAreaId: subArea.id,
      areaName: area.name,
      areaDescription: area.description || '',
      subAreaName: subArea.title,
      subAreaDescription: subArea.description || '',
      subAreaImage: subArea.mapImage || (subArea.image !== '/assets/map.webp' ? subArea.image : null),
      societies,
      mapSliderImages,
      galleryImages,
      statistics: {
        totalSocieties: societies.length,
        societiesWithMaps: societies.filter((s) => s.hasMapImage).length,
        societiesWithGallery: societies.filter((s) => s.hasGallery).length,
        totalMapImages: mapSliderImages.length,
        totalGalleryImages: galleryImages.length,
      },
    };
  } catch {
    return null;
  }
});
