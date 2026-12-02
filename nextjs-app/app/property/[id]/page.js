import { notFound, permanentRedirect } from 'next/navigation';
import PropertyDetail from '@/components/PropertyDetail';
import { getPublicAreas, getPublicPropertyById } from '@/lib/catalogue-data';
import { getProjectGuide } from '@/lib/project-guides.mjs';
import { findListingProject, projectDisplayName } from '@/lib/project-listings.mjs';
import {
  areaPath, buildBreadcrumbSchema, buildPropertySchema,
  pageMetadata, propertyPath, serializeJsonLd, societyPath,
} from '@/lib/seo';

export const revalidate = 300;

async function getListing(params) {
  const { id } = await params;
  const property = await getPublicPropertyById(id);
  if (!property) notFound();

  const areas = await getPublicAreas();
  const area = Object.hasOwn(areas, property.areaKey) ? areas[property.areaKey] : null;
  const match = findListingProject(area, property);
  const project = match && {
    name: getProjectGuide(area.key, match.subArea.id, match.society.id)?.title || projectDisplayName(match.society, match.subArea),
    township: match.subArea.title,
    href: societyPath(area.key, match.subArea, match.society),
  };
  return { id, property, area, project };
}

export async function generateMetadata({ params }) {
  const { property, project } = await getListing(params);
  const { title, location, area, price, beds, propertyType, isPlot } = property;
  const appendLocation = location && !title.toLowerCase().includes(location.toLowerCase());
  const typeLabel = `${propertyType === 'commercial' ? 'Commercial' : 'Residential'} ${isPlot ? 'plot' : 'property'}`;
  const details = [beds > 0 ? `${beds} BHK` : null, area, price].filter(Boolean);
  const listingTitle = project
    ? [area, title, '–', project.name].filter(Boolean).join(' ')
    : appendLocation ? `${title} in ${location}` : title;
  return pageMetadata({
    title: listingTitle,
    description: property.description ||
      [project ? `${title} in ${project.name}, ${project.township}` : location ? `${typeLabel} in ${location}` : typeLabel,
        ...details, 'Enquire with Pawan Buildhome'].join(' · '),
    path: propertyPath(property),
    image: property.images[0],
  });
}

export default async function PropertyDetailPage({ params }) {
  const { id, property, area, project } = await getListing(params);

  const path = propertyPath(property);
  if (id !== path.split('/').at(-1)) permanentRedirect(path);

  const areaUrl = area ? areaPath(area.key) : null;
  const areaName = area?.displayName || property.areaKey.replaceAll('-', ' ');
  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Properties', path: '/properties' },
    ...(area ? [{ name: areaName, path: areaUrl }] : []),
    ...(project ? [{ name: project.name, path: project.href }] : []),
    { name: property.title, path },
  ]);
  const listing = buildPropertySchema(property, areaName, path);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(listing) }} />
      <PropertyDetail key={property.id} property={property} areaName={areaName} areaUrl={areaUrl} project={project} />
    </>
  );
}
