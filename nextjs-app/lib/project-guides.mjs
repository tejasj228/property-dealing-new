// Project facts are editorial. Inventory, photos and prices come from the live catalogue.
const guides = [{
  areaKey: 'yamuna-expressway',
  subAreaId: 1777632021461,
  societyId: 1777635306193,
  title: 'Gaur Aerocity Commercial Plots',
  searchLocation: 'Sector 19, Greater Noida',
  location: 'Gaur Yamuna City, Sector 19, Yamuna Expressway, Greater Noida',
  description: 'Compare asking prices, plot sizes and listing photos for Gaur Aerocity commercial plots in Sector 19, Greater Noida. View the layout and arrange a visit.',
  intro: 'Aerocity Yamuna is the commercial plot development inside Gaur Yamuna City in Sector 19, Greater Noida. Check each plot’s location and road frontage against the developer layout before shortlisting it for a visit.',
  registration: 'UPRERAPRJ342117',
  developerUrl: 'https://www.gaursonsindia.com/gaur-yamuna-city-aero-city.php',
  layoutUrl: 'https://www.gaursonsindia.com/images/aerocity/Aerocity-Yamuna-siteplan.jpg',
  officeId: 'greater-noida-office',
  updatedAt: '2026-12-02',
  visitChecklist: [
    { label: 'Pinpoint the plot', text: 'Ask for the plot number and dimensions. On the layout and on site, compare frontage, road width, access and the location of the nearest entry.' },
    { label: 'Compare the full price', text: 'Ask for a written breakdown showing the asking price, any separate transfer or development charges, and registration costs. Use the same area unit across quotations.' },
    { label: 'Check feasibility for your use', text: 'Tell us what you intend to build or operate. Ask for the plot-specific documents so you can confirm permitted use, access, parking and utility provisions.' },
  ],
}];

export function getProjectGuide(areaKey, subAreaId, societyId) {
  return guides.find((guide) => guide.areaKey === areaKey &&
    guide.subAreaId === Number(subAreaId) && guide.societyId === Number(societyId));
}
