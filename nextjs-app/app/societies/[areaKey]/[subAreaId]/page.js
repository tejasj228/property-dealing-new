import { notFound, permanentRedirect } from 'next/navigation';
import Societies from '@/components/Societies';
import { getPublicSubArea } from '@/lib/catalogue-data';
import {
  areaPath, buildBreadcrumbSchema, buildCollectionSchema, canIndexSubArea,
  pageMetadata, serializeJsonLd, societyPath, subAreaPath,
} from '@/lib/seo';

export const revalidate = 300;

async function getNeighbourhood(params) {
  const { areaKey, subAreaId } = await params;
  const content = await getPublicSubArea(areaKey, subAreaId);
  if (!content) notFound();
  return { ...content, subAreaId, path: subAreaPath(areaKey, content.subArea) };
}

export async function generateMetadata({ params }) {
  const { area, subArea, path } = await getNeighbourhood(params);
  return pageMetadata({
    title: `${subArea.title}, ${area.displayName} – Projects & Maps`,
    description: subArea.description ||
      `Explore published projects and location maps for ${subArea.title}, ${area.displayName} with Pawan Buildhome.`,
    path,
    image: subArea.mapImage || subArea.image || subArea.societies.find((society) => society.primaryDisplayImage)?.primaryDisplayImage,
    index: canIndexSubArea(subArea),
  });
}

export default async function SocietiesPage({ params }) {
  const { area, subArea, subAreaId, path } = await getNeighbourhood(params);
  if (subAreaId !== path.split('/').at(-1)) permanentRedirect(path);

  const breadcrumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: area.displayName, path: areaPath(area.key) },
    { name: subArea.title, path },
  ]);

  const collection = buildCollectionSchema({
    name: `${subArea.title}, ${area.displayName} – Projects`,
    description: subArea.description,
    path,
    items: subArea.societies.map((society) => ({
      name: society.name,
      path: societyPath(area.key, subArea, society),
      image: society.primaryDisplayImage,
    })),
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(collection) }} />
      <Societies key={path} areaKey={area.key} areaName={area.displayName} subArea={subArea} />
    </>
  );
}
