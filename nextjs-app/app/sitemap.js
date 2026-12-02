import { connection } from 'next/server';
import { getPublicAreas, getPublicProperties } from '@/lib/catalogue-data';
import { getProjectGuide } from '@/lib/project-guides.mjs';
import {
  absoluteUrl, areaPath, canIndexArea, canIndexSociety, canIndexSubArea,
  officePath, propertyPath, SITE_INFO, societyPath, subAreaPath,
} from '@/lib/seo';

function escapeXml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function entry(path, { images = [], lastModified } = {}) {
  // Next 16.2.2 inserts sitemap URLs directly into the XML.
  const imageUrls = [...new Set(images)]
    .filter((image) => image && /^(https?:\/\/|\/(?!\/))/i.test(image) && !/\.pdf(?:$|[?#])/i.test(image))
    .slice(0, 5)
    .map((image) => escapeXml(absoluteUrl(image)));

  return {
    url: escapeXml(absoluteUrl(path)),
    ...(lastModified ? { lastModified } : {}),
    ...(imageUrls.length ? { images: imageUrls } : {}),
  };
}

export default async function sitemap() {
  await connection();
  const [areas, properties] = await Promise.all([
    getPublicAreas(),
    getPublicProperties(),
  ]);

  const routes = ['/', '/properties', '/contact'].map((path) => entry(path));
  routes.push(...SITE_INFO.offices.map((office) => entry(officePath(office))));
  const populatedAreas = new Set(properties.map((property) => property.areaKey));

  for (const area of Object.values(areas)) {
    if (canIndexArea(area, populatedAreas.has(area.key))) {
      routes.push(entry(areaPath(area.key)));
    }

    for (const subArea of area.subAreas) {
      if (canIndexSubArea(subArea)) {
        routes.push(entry(subAreaPath(area.key, subArea), {
          images: [subArea.mapImage, subArea.image, ...subArea.societies.map((society) => society.primaryDisplayImage)],
        }));
      }

      for (const society of subArea.societies) {
        const guide = getProjectGuide(area.key, subArea.id, society.id);
        if (guide || canIndexSociety(society)) {
          routes.push(entry(societyPath(area.key, subArea, society), {
            images: [society.primaryDisplayImage, society.mapImage, ...society.images],
            lastModified: guide?.updatedAt,
          }));
        }
      }
    }
  }

  for (const property of properties) {
    routes.push(entry(propertyPath(property), {
      images: property.images,
      lastModified: property.updatedAt || property.createdAt,
    }));
  }

  return routes;
}
