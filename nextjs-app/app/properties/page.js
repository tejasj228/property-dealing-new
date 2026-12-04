import Catalogue, { catalogueMetadata } from '@/components/CataloguePage';

export const revalidate = 60;

export function generateMetadata() {
  return catalogueMetadata({ searchParams: {} });
}

export default function CataloguePage() {
  return <Catalogue />;
}
