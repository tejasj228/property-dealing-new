import test from 'node:test';
import assert from 'node:assert/strict';
import { findListingProject, projectDisplayName } from '../lib/project-listings.mjs';
import {
  slugify,
  extractObjectId,
  extractCatalogueId,
  propertyPath,
  societyPath,
  subAreaPath,
  canIndexArea,
  canIndexSubArea,
  canIndexSociety,
  ogImageUrl,
  getPlotComparison,
  parseInrPrice,
  serializeJsonLd,
  buildOrganizationSchema,
  buildPropertySchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
} from '../lib/seo.js';

test('slugify and propertyPath generate keyword-rich URLs and preserve 24-char ObjectIds', () => {
  const prop = {
    _id: '67a1b2c3d4e5f60718293a4b',
    title: '3 BHK Luxury Flat — Skytech Matrott',
    location: 'Sector 76, Noida',
  };
  assert.equal(slugify('3 BHK Luxury Flat!'), '3-bhk-luxury-flat');
  const path = propertyPath(prop);
  assert.equal(path, '/property/3-bhk-luxury-flat-skytech-matrott-sector-76-noida-67a1b2c3d4e5f60718293a4b');
  assert.equal(extractObjectId(path.replace('/property/', '')), '67a1b2c3d4e5f60718293a4b');
  assert.equal(extractObjectId('67a1b2c3d4e5f60718293a4b'), '67a1b2c3d4e5f60718293a4b');
  assert.equal(extractObjectId('invalid-id'), null);
});

test('ogImageUrl transforms Cloudinary uploads to 1200x630 social cards', () => {
  const transformed = ogImageUrl('https://res.cloudinary.com/demo/image/upload/v1/house.jpg');
  assert.match(transformed, /\/image\/upload\/f_jpg,q_auto,w_1200,h_630,c_fill,g_auto\/v1\/house\.jpg$/);
  assert.equal(ogImageUrl('https://example.com/photo.jpg'), 'https://example.com/photo.jpg');
});

test('neighbourhood and project slugs preserve legacy numeric IDs across renames', () => {
  const sector = { id: 1782633295061, title: 'Gaur Yamuna City – Sector 19' };
  const project = { id: 1777635306193, name: 'GYC Aerocity Commercial Plots' };
  const parent = subAreaPath('yamuna-expressway', sector);
  assert.equal(parent, '/societies/yamuna-expressway/gaur-yamuna-city-sector-19-1782633295061');
  const path = societyPath('yamuna-expressway', sector, project);
  assert.equal(path, `${parent}/gyc-aerocity-commercial-plots-1777635306193`);
  assert.equal(extractCatalogueId(path.split('/').at(-1)), project.id);
  assert.equal(extractCatalogueId('previous-project-name-1777635306193'), project.id);
  assert.equal(extractCatalogueId('1777635306193'), project.id);
  assert.equal(extractCatalogueId('1777635306193-extra'), null);
  assert.equal(extractCatalogueId('999999999999999999999'), null);
  assert.equal(extractObjectId('%not-encoded'), null);
});

test('catalogue indexing requires published content or inventory', () => {
  const emptySubArea = { title: 'Upcoming sector', description: ' ', societies: [] };
  const emptyArea = { description: '', subAreas: [emptySubArea] };
  assert.equal(canIndexSubArea(emptySubArea), false);
  assert.equal(canIndexArea(emptyArea, false), false);
  assert.equal(canIndexArea(emptyArea, true), true);
  assert.equal(canIndexSubArea({ ...emptySubArea, mapImage: '/sector-map.jpg' }), true);
  assert.equal(canIndexSociety({ name: 'Upcoming project', description: ' ' }), false);
  assert.equal(canIndexSociety({ primaryDisplayImage: '/project-photo.jpg' }), true);
});

test('project links match complete location names and reject adjacent or ambiguous projects', () => {
  const society = { name: 'GYC Aerocity Commercial Plots' };
  const subArea = { title: 'Gaur Yamuna City', societies: [society] };
  const area = { key: 'yamuna-expressway', subAreas: [subArea] };
  const listing = (location) => ({ areaKey: area.key, location });
  assert.equal(projectDisplayName(society, subArea), 'Aerocity Commercial Plots');
  for (const name of ['Aerocity commercial plot - Gaur', 'Gaur Aerocity Commercial Plot', 'Aerocity Commercial Plot']) {
    assert.equal(findListingProject(area, listing(name))?.society, society);
  }
  for (const name of ['Gaur Aerocity Commercial Plot Phase 2', 'Aerocity Studio Apartment', 'Aerocity']) {
    assert.equal(findListingProject(area, listing(name)), null);
  }
  assert.equal(findListingProject(area, { areaKey: 'noida', location: 'Aerocity Commercial Plot' }), null);
  area.subAreas.push({ title: 'Other Township', societies: [{ name: 'Aerocity Commercial Plot' }] });
  assert.equal(findListingProject(area, listing('Aerocity Commercial Plot')), null);
});

test('parseInrPrice handles Indian Lakh and Crore formats accurately', () => {
  assert.equal(parseInrPrice('₹1.25 Cr'), 12500000);
  assert.equal(parseInrPrice('85 Lakhs'), 8500000);
  assert.equal(parseInrPrice('Rs 45.5 Lac'), 4550000);
  assert.equal(parseInrPrice('Price on Request'), null);
});

test('plot comparisons show a rate only for a single asking price and explicit square yards', () => {
  assert.deepEqual(getPlotComparison({ area: '224 Sq.yd', price: '9.5 CR' }), {
    size: '224 sq yd', price: '9.5 CR', rate: '₹4,24,107',
  });
  assert.equal(getPlotComparison({ area: '93 SQYD', price: '1.90 CR' }).rate, '₹2,04,301');
  assert.equal(getPlotComparison({ area: '93 sq m', price: '1.90 CR' }).rate, null);
  assert.equal(getPlotComparison({ area: '93', price: '1.90 CR' }).rate, null);
  assert.equal(getPlotComparison({ area: '93 sq yd', price: '1.90–2.25 CR' }).rate, null);
  assert.equal(getPlotComparison({ area: '93 sq yd', price: '₹20,000 per sq ft' }).rate, null);
});

test('JSON-LD builders output valid XSS-safe structured data for offices, listings, breadcrumbs and FAQs', () => {
  const org = buildOrganizationSchema();
  assert.equal(org['@context'], 'https://schema.org');
  assert.ok(org['@graph'].some((item) => item['@id']?.endsWith('#noida-office')));
  assert.ok(org['@graph'].some((item) => item['@id']?.endsWith('#greater-noida-office')));
  assert.ok(org['@graph'].some((item) => item['@type'] === 'WebSite'));

  const listing = buildPropertySchema(
    {
      _id: '67a1b2c3d4e5f60718293a4b',
      title: 'Corner Plot <script>',
      price: '₹1.5 Cr',
      location: 'Gaur Yamuna City, Sec-19',
      propertyType: 'residential',
      beds: 3,
      baths: 2,
      images: ['https://res.cloudinary.com/demo/image/upload/v1/plot.jpg'],
      features: ['Park Facing', 'Gated Society'],
      isActive: true,
    },
    'Yamuna Expressway',
    '/property/corner-plot-67a1b2c3d4e5f60718293a4b'
  );
  assert.equal(listing['@type'], 'RealEstateListing');
  assert.equal(listing.offers.price, 15000000);
  assert.equal(listing.offers.priceCurrency, 'INR');

  const serialized = serializeJsonLd(listing);
  assert.ok(!serialized.includes('<script>'), 'JSON-LD must escape < to prevent XSS');
  assert.ok(serialized.includes('\\u003cscript>'));

  const crumbs = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Properties', path: '/properties' },
  ]);
  assert.equal(crumbs.itemListElement.length, 2);

  const faq = buildFaqSchema();
  assert.equal(faq['@type'], 'FAQPage');
  assert.ok(faq.mainEntity.length >= 4);
});
