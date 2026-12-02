import ErrorBoundary from '@/components/ErrorBoundary';
import Societies from '@/components/Societies';
import { getPublicSubAreaSocieties } from '@/lib/catalogue-data';
import {
  buildBreadcrumbSchema,
  buildCollectionSchema,
  ogImageUrl,
  serializeJsonLd,
} from '@/lib/seo';

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { areaKey, subAreaId } = await params;
  const decodedAreaKey = decodeURIComponent(areaKey || '');
  const content = await getPublicSubAreaSocieties(decodedAreaKey, subAreaId);

  if (!content) {
    return {
      title: 'Neighbourhood Societies & Maps',
      description: 'Explore residential societies, sector maps, and communities across Noida, Greater Noida, and Yamuna Expressway.',
    };
  }

  const societyNames = (content.societies || [])
    .slice(0, 4)
    .map((s) => s.name)
    .filter(Boolean)
    .join(', ');

  const title = `${content.subAreaName}, ${content.areaName} — Societies, Layouts & Maps`;
  const description = (
    content.subAreaDescription ||
    `Explore ${content.societies.length} residential societies and location maps in ${content.subAreaName}, ${content.areaName}${societyNames ? ` including ${societyNames}` : ''}. Connect with Pawan Buildhome for plots and flats.`
  ).slice(0, 160);

  const canonical = `/societies/${encodeURIComponent(decodedAreaKey)}/${encodeURIComponent(String(subAreaId))}`;
  const heroImg =
    content.societies?.find((s) => s.primaryDisplayImage)?.primaryDisplayImage ||
    content.subAreaImage ||
    null;
  const previewImage = heroImg ? ogImageUrl(heroImg) : null;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'website',
      ...(previewImage
        ? {
            images: [
              {
                url: previewImage,
                width: 1200,
                height: 630,
                alt: `${content.subAreaName}, ${content.areaName} — Pawan Buildhome`,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(previewImage ? { images: [previewImage] } : {}),
    },
  };
}

export default async function SocietiesPage({ params }) {
  const { areaKey, subAreaId } = await params;
  const decodedAreaKey = decodeURIComponent(areaKey || '');
  const content = await getPublicSubAreaSocieties(decodedAreaKey, subAreaId);
  const canonical = `/societies/${encodeURIComponent(decodedAreaKey)}/${encodeURIComponent(String(subAreaId))}`;

  const breadcrumbs = content
    ? buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: content.areaName, path: `/listings/${encodeURIComponent(decodedAreaKey)}` },
        { name: content.subAreaName, path: canonical },
      ])
    : null;

  const collectionSchema = content
    ? buildCollectionSchema({
        name: `${content.subAreaName}, ${content.areaName} Societies`,
        description:
          content.subAreaDescription ||
          `Residential communities, maps, and property guidance in ${content.subAreaName}, ${content.areaName}.`,
        path: canonical,
        items: (content.societies || []).map((s) => ({
          name: s.name,
          path: `${canonical}#society-${s.id}`,
          image: s.primaryDisplayImage,
        })),
      })
    : null;

  return (
    <ErrorBoundary>
      {breadcrumbs && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }}
        />
      )}
      {collectionSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(collectionSchema) }}
        />
      )}
      <Societies initialContent={content} />
    </ErrorBoundary>
  );
}
