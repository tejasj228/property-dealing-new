import { getPublicAreas, getPublicProperties } from '@/lib/catalogue-data';
import { absoluteUrl, ogImageUrl, propertyPath } from '@/lib/seo';

export const revalidate = 3600;

export default async function sitemap() {
  const now = new Date();
  const [areas, properties] = await Promise.all([
    getPublicAreas(),
    getPublicProperties('all', 'all'),
  ]);

  const staticRoutes = [
    {
      url: absoluteUrl('/'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: absoluteUrl('/properties'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: absoluteUrl('/contact'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.75,
    },
  ];

  const areaRoutes = [];
  const societyRoutes = [];

  for (const [key, area] of Object.entries(areas || {})) {
    const areaModified = area.updatedAt ? new Date(area.updatedAt) : now;
    areaRoutes.push({
      url: absoluteUrl(`/listings/${encodeURIComponent(key)}`),
      lastModified: areaModified,
      changeFrequency: 'weekly',
      priority: 0.85,
    });

    for (const sub of area.subAreas || []) {
      const subImages = [];
      if (sub.mapImage) subImages.push(ogImageUrl(sub.mapImage));
      for (const society of sub.societies || []) {
        if (society.primaryDisplayImage) subImages.push(ogImageUrl(society.primaryDisplayImage));
      }
      const uniqueImages = [...new Set(subImages.filter(Boolean))].slice(0, 5);

      societyRoutes.push({
        url: absoluteUrl(`/societies/${encodeURIComponent(key)}/${encodeURIComponent(String(sub.id))}`),
        lastModified: areaModified,
        changeFrequency: 'weekly',
        priority: 0.8,
        ...(uniqueImages.length ? { images: uniqueImages } : {}),
      });
    }
  }

  const propertyRoutes = (properties || []).map((property) => {
    const images = (property.images || []).map((img) => ogImageUrl(img)).filter(Boolean).slice(0, 5);
    return {
      url: absoluteUrl(propertyPath(property)),
      lastModified: property.updatedAt ? new Date(property.updatedAt) : property.createdAt ? new Date(property.createdAt) : now,
      changeFrequency: 'weekly',
      priority: 0.9,
      ...(images.length ? { images } : {}),
    };
  });

  return [...staticRoutes, ...areaRoutes, ...societyRoutes, ...propertyRoutes];
}
