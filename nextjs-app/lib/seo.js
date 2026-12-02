export const SITE_INFO = {
  name: 'Pawan Buildhome',
  legalName: 'Pawan Buildhome',
  tagline: 'Plots, Flats & Commercial Property in Noida, Greater Noida & Yamuna Expressway',
  description:
    'Trusted real estate consultant in NCR for residential plots, apartments, and commercial spaces across Noida Sector 76, Greater Noida, Gaur Yamuna City, YEIDA sectors, and the Jewar Airport corridor.',
  email: 'pawan127jitendra@gmail.com',
  primaryPhone: '+91-9811186086',
  primaryPhoneHref: '+919811186086',
  whatsappNumber: '919811186086',
  phones: ['+91-9811186086', '+91-9811186083', '0120-3244364'],
  visitingHours: 'Tuesday to Sunday, 10:00 AM to 7:00 PM',
  instagramUrl: 'https://www.instagram.com/pawan.buildhome',
  serviceAreas: [
    'Noida',
    'Sector 76 Noida',
    'Greater Noida',
    'Yamuna Expressway',
    'Gaur Yamuna City',
    'YEIDA Sectors',
    'Noida International Airport (Jewar) Corridor',
    'Ghaziabad',
    'Delhi NCR',
  ],
  offices: [
    {
      id: 'noida-office',
      slug: 'noida-sector-76',
      location: 'Sector 76, Noida',
      name: 'Pawan Buildhome — Noida Office',
      shortName: 'Noida Office',
      streetAddress: 'Shop No.1, SKYTECH MATROTT, Market, Aditya Celebrity Homes, Sector 76',
      addressLocality: 'Noida',
      addressRegion: 'Uttar Pradesh',
      postalCode: '201316',
      addressCountry: 'IN',
      mapsUrl: 'https://maps.app.goo.gl/F4oyJaHCwG5fEHzn8?g_st=iw',
      geo: { latitude: 28.5672, longitude: 77.3812 },
    },
    {
      id: 'greater-noida-office',
      slug: 'gaur-yamuna-city-sector-19',
      location: 'Gaur Yamuna City, Sector 19',
      name: 'Pawan Buildhome — Greater Noida & Yamuna Expressway Office',
      shortName: 'Greater Noida Office',
      streetAddress: 'GF 90 & 96 Gaur Runway Suites, Gaur Yamuna City Sec-19, Yamuna Expressway',
      addressLocality: 'Greater Noida',
      addressRegion: 'Uttar Pradesh',
      postalCode: '203201',
      addressCountry: 'IN',
      mapsUrl: 'https://maps.google.com/?q=28.306482,77.558189',
      geo: { latitude: 28.306482, longitude: 77.558189 },
    },
  ],
};

export const HOME_FAQS = [
  {
    question: 'Which areas in NCR does Pawan Buildhome cover?',
    answer:
      'We specialize in residential plots, apartments, villas, and commercial spaces across Noida (including Sector 76 and central sectors), Greater Noida, Gaur Yamuna City (Sector 19), YEIDA sectors along the Yamuna Expressway, and properties near Noida International Airport (Jewar).',
  },
  {
    question: 'Do you deal in both residential and commercial properties?',
    answer:
      'Yes. We assist buyers and investors with residential flats, builder floors, authority/freehold plots, retail shops, high-street commercial units, and office spaces across Noida and Greater Noida.',
  },
  {
    question: 'Can I arrange a guided site visit along Yamuna Expressway or Noida?',
    answer:
      'Yes. You can book a site visit by calling +91-9811186086, messaging us on WhatsApp, or visiting either of our offices in Sector 76 Noida or Gaur Yamuna City, Sector 19, Greater Noida (Tuesday to Sunday, 10:00 AM to 7:00 PM).',
  },
  {
    question: 'Are the property listings and society layouts verified?',
    answer:
      'Our local team works directly with societies and developers across NCR to help you review sector layouts, society maps, amenities, location connectivity, and current availability before making a decision.',
  },
  {
    question: 'How can I check current plot or flat availability near Jewar Airport?',
    answer:
      'Browse our live Properties and Areas sections for updated residential and commercial listings, or reach out directly with your budget and preferred sector so our team can share matching options.',
  },
];

export function getSiteUrl() {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : null,
    process.env.FRONTEND_URL && !process.env.FRONTEND_URL.includes('localhost')
      ? process.env.FRONTEND_URL
      : null,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
    process.env.FRONTEND_URL,
  ];

  for (const raw of candidates) {
    if (!raw || typeof raw !== 'string') continue;
    const trimmed = raw.trim().replace(/\/+$/, '');
    if (!trimmed) continue;
    try {
      const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
      new URL(normalized);
      return normalized;
    } catch {
      // Ignore malformed candidate and fall through.
    }
  }

  return 'http://localhost:3100';
}

export function absoluteUrl(path = '/') {
  const base = getSiteUrl();
  if (!path) return base;
  if (/^https?:\/\//i.test(path)) return path;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

export function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

const OBJECT_ID_REGEX = /([a-fA-F0-9]{24})$/;

export function extractObjectId(param) {
  if (!param || typeof param !== 'string') return null;
  const match = param.trim().match(OBJECT_ID_REGEX);
  return match ? match[1].toLowerCase() : null;
}

function namedIdSegment(name, id) {
  const slug = slugify(name).replace(/-+$/, '');
  return slug ? `${slug}-${id}` : String(id);
}

export function extractCatalogueId(segment) {
  // A bare ID is valid for older links. Named URLs always end in "-ID".
  const match = String(segment).match(/(?:^|-)(\d+)$/);
  const id = match ? Number(match[1]) : NaN;
  return Number.isSafeInteger(id) ? id : null;
}

export function areaPath(key) {
  return `/listings/${encodeURIComponent(key)}`;
}

export function officePath(office) {
  return `/contact/${office.slug}`;
}

export function subAreaPath(key, subArea) {
  return `/societies/${encodeURIComponent(key)}/${namedIdSegment(subArea.title, subArea.id)}`;
}

export function societyPath(key, subArea, society) {
  return `${subAreaPath(key, subArea)}/${namedIdSegment(society.name, society.id)}`;
}

export function canIndexSubArea(subArea) {
  return Boolean(subArea.description?.trim() || subArea.mapImage || subArea.image || subArea.societies?.length);
}

export function canIndexArea(area, hasProperties) {
  return Boolean(area.description?.trim() || hasProperties || area.subAreas.some(canIndexSubArea));
}

export function canIndexSociety(society) {
  return Boolean(society.description?.trim() || society.primaryDisplayImage || society.amenities?.length);
}

export function pageMetadata({ title, description, path, image, index = true }) {
  const preview = ogImageUrl(image);
  const text = description.trim().replace(/\s+/g, ' ');
  const excerpt = text.length > 160 ? `${text.slice(0, 157).replace(/\s+\S*$/, '')}…` : text;
  return {
    title,
    description: excerpt,
    alternates: { canonical: path },
    openGraph: {
      title,
      description: excerpt,
      url: path,
      type: 'website',
      siteName: SITE_INFO.name,
      locale: 'en_IN',
      ...(preview ? { images: [{ url: preview, alt: title }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: excerpt,
      ...(preview ? { images: [preview] } : {}),
    },
    ...(!index ? { robots: { index: false, follow: true } } : {}),
  };
}

export function propertyPath(property) {
  const id = String(property?._id || property?.id || '').trim();
  if (!id) return '/properties';
  const slugParts = [property?.title, property?.location].filter(Boolean).join(' ');
  const slug = slugify(slugParts);
  return slug ? `/property/${encodeURIComponent(`${slug}-${id}`)}` : `/property/${encodeURIComponent(id)}`;
}

export function ogImageUrl(url) {
  if (!url || typeof url !== 'string') return null;
  if (url.includes('res.cloudinary.com') && url.includes('/image/upload/') && !/\.pdf(?:$|[?#])/i.test(url)) {
    return url.replace('/image/upload/', '/image/upload/f_jpg,q_auto,w_1200,h_630,c_fill,g_auto/');
  }
  return /^https?:\/\//i.test(url) ? url : absoluteUrl(url);
}

export function buildWhatsAppUrl(message) {
  const text = encodeURIComponent(
    message || 'Hi Pawan Buildhome, I am interested in properties in Noida / Greater Noida / Yamuna Expressway.'
  );
  return `https://wa.me/${SITE_INFO.whatsappNumber}?text=${text}`;
}

export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function parseInrPrice(priceText) {
  if (!priceText || typeof priceText !== 'string') return null;
  const cleaned = priceText.replace(/,/g, '').toLowerCase();
  const match = cleaned.match(/(\d+(?:\.\d+)?)\s*(cr|crore|crores|lakh|lakhs|lac|lacs|k)?/i);
  if (!match) return null;
  const amount = parseFloat(match[1]);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const unit = (match[2] || '').toLowerCase();
  if (unit.startsWith('cr')) return Math.round(amount * 10000000);
  if (unit.startsWith('la')) return Math.round(amount * 100000);
  if (unit === 'k') return Math.round(amount * 1000);
  if (amount >= 100000) return Math.round(amount);
  return null;
}

const inrAmount = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function getPlotComparison({ area, price }) {
  const yards = /^\s*(\d+(?:\.\d+)?)\s*sq\.?\s*(?:yd|yrd|yard)s?\.?\s*$/i.exec(area || '');
  const size = Number(yards?.[1]);
  const exactPrice = /^\s*(?:₹|rs\.?|inr)?\s*(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3})(?:\.\d+)?\s*(?:cr(?:ores?)?|lakhs?|lacs?)?\s*$/i.test(price || '');
  const amount = exactPrice ? parseInrPrice(price) : null;
  return {
    size: yards ? `${yards[1]} sq yd` : area,
    price,
    rate: amount && size > 0 && Number.isFinite(amount / size) ? inrAmount.format(amount / size) : null,
  };
}

export function buildOrganizationSchema() {
  const siteUrl = getSiteUrl();
  const orgId = `${siteUrl}/#organization`;
  const websiteId = `${siteUrl}/#website`;

  const openingHoursSpecification = [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '10:00',
      closes: '19:00',
    },
  ];

  const offices = SITE_INFO.offices.map((office) => ({
    '@type': 'RealEstateAgent',
    '@id': `${siteUrl}/#${office.id}`,
    name: office.name,
    url: absoluteUrl(officePath(office)),
    image: `${siteUrl}/opengraph-image`,
    telephone: SITE_INFO.primaryPhone,
    email: SITE_INFO.email,
    parentOrganization: { '@id': orgId },
    priceRange: '₹₹-₹₹₹',
    areaServed: SITE_INFO.serviceAreas.map((name) => ({ '@type': 'Place', name })),
    address: {
      '@type': 'PostalAddress',
      streetAddress: office.streetAddress,
      addressLocality: office.addressLocality,
      addressRegion: office.addressRegion,
      postalCode: office.postalCode,
      addressCountry: office.addressCountry,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: office.geo.latitude,
      longitude: office.geo.longitude,
    },
    hasMap: office.mapsUrl,
    openingHoursSpecification,
    sameAs: [SITE_INFO.instagramUrl],
  }));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'RealEstateAgent',
        '@id': orgId,
        name: SITE_INFO.name,
        url: siteUrl,
        logo: `${siteUrl}/apple-icon.png`,
        image: `${siteUrl}/opengraph-image`,
        description: SITE_INFO.description,
        email: SITE_INFO.email,
        telephone: SITE_INFO.primaryPhone,
        contactPoint: SITE_INFO.phones.map((telephone) => ({
          '@type': 'ContactPoint',
          telephone,
          contactType: 'sales',
          areaServed: 'IN',
          availableLanguage: ['English', 'Hindi'],
        })),
        areaServed: SITE_INFO.serviceAreas.map((name) => ({ '@type': 'Place', name })),
        sameAs: [SITE_INFO.instagramUrl],
        subOrganization: offices.map((o) => ({ '@id': o['@id'] })),
      },
      ...offices,
      {
        '@type': 'WebSite',
        '@id': websiteId,
        name: SITE_INFO.name,
        url: siteUrl,
        publisher: { '@id': orgId },
        inLanguage: 'en-IN',
      },
    ],
  };
}

export function buildBreadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildFaqSchema(faqs = HOME_FAQS) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildCollectionSchema({ name, description, path, items = [] }) {
  const url = absoluteUrl(path);
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url,
    isPartOf: { '@id': `${getSiteUrl()}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.slice(0, 50).map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        url: absoluteUrl(item.path),
        ...(item.image ? { image: ogImageUrl(item.image) } : {}),
      })),
    },
  };
}

export function buildPropertySchema(property, areaName, canonicalPath) {
  const url = absoluteUrl(canonicalPath);
  const numericPrice = parseInrPrice(property.price);
  const images = (property.images || []).map((img) => ogImageUrl(img)).filter(Boolean);

  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    '@id': `${url}#listing`,
    name: property.title,
    description:
      property.description ||
      `${property.propertyType === 'commercial' ? 'Commercial' : 'Residential'} property in ${property.location || areaName || 'NCR'} offered by Pawan Buildhome.`,
    url,
    ...(images.length ? { image: images } : {}),
    ...(property.createdAt ? { datePosted: new Date(property.createdAt).toISOString() } : {}),
    ...(property.updatedAt ? { dateModified: new Date(property.updatedAt).toISOString() } : {}),
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'INR',
      ...(numericPrice ? { price: numericPrice } : {}),
      description: property.price,
      availability:
        property.isActive === false
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock',
      seller: {
        '@type': 'RealEstateAgent',
        '@id': `${getSiteUrl()}/#organization`,
        name: SITE_INFO.name,
        telephone: SITE_INFO.primaryPhone,
      },
    },
    about: {
      '@type': property.isPlot || property.propertyType === 'commercial' ? 'Place' : 'Residence',
      name: property.title,
      ...(property.beds > 0 ? { numberOfRooms: property.beds, numberOfBedrooms: property.beds } : {}),
      ...(property.baths > 0 ? { numberOfBathroomsTotal: property.baths } : {}),
      address: {
        '@type': 'PostalAddress',
        streetAddress: property.location || areaName || 'NCR',
        addressLocality: areaName || 'Noida / Greater Noida',
        addressRegion: 'Uttar Pradesh',
        addressCountry: 'IN',
      },
      ...(property.features?.length
        ? {
            amenityFeature: property.features.map((feature) => ({
              '@type': 'LocationFeatureSpecification',
              name: feature,
              value: true,
            })),
          }
        : {}),
    },
  };
}
