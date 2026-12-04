'use client';
import CustomSelect from '../CustomSelect';
import BrandIcon from '../BrandIcon';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { contentImageUrl, contentImageSrcSet } from '@/lib/image-url.mjs';
import dynamic from 'next/dynamic';
import { LazyMotion, domAnimation, m, useReducedMotion, useScroll } from 'motion/react';
import { GuidanceKeys, LayeredMap, PropertyWorld } from './SpatialElements';
import styles from './Landing.module.css';
import PropertyMap from './PropertyMap';
import { CITY_DISTRICTS } from './city-districts.mjs';
import { Navigation, Footer, useSiteTheme } from '../SiteElements';
import { usePublishedProperties } from './usePublishedProperties';
import { areaPath, HOME_FAQS, subAreaPath } from '@/lib/seo';

const ArchitectureScene = dynamic(() => import('./ArchitectureScene'), { ssr: false });

function Icon({ name, className = '' }) {
  return <BrandIcon className={`fa-solid fa-${name} ${className}`} aria-hidden="true"  />;
}

function Reveal({ children, className = '', delay = 0 }) {
  const reduce = useReducedMotion();
  return (
    <m.div className={className} initial={false}
      whileInView={reduce ? undefined : { opacity: [0.65, 1] }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.65, delay, ease: [0.2, 0.7, 0.2, 1] }}>
      {children}
    </m.div>
  );
}


function CityPoster({ theme }) {
  const selected = theme === 'dark' ? 'dark' : 'light';
  const sources = name => `/assets/city-${name}-640.webp 640w, /assets/city-${name}-1280.webp 1280w`;
  return <picture className={styles.fallback} aria-hidden="true">
    {theme === 'system' && <source media="(prefers-color-scheme: dark)" srcSet={sources('dark')} sizes="(max-width: 767px) 100vw, 65vw" />}
    <img className={styles.cityPoster} src={`/assets/city-${selected}-640.webp`} srcSet={sources(selected)}
      sizes="(max-width: 767px) 100vw, 65vw" width="1280" height="990" alt="" fetchPriority="high" />
  </picture>;
}

function Hero({ theme }) {
  const [mountScene, setMountScene] = useState(false);
  useEffect(() => {
    // Give the server-rendered city one paint before requesting the interactive renderer.
    let second;
    const first = requestAnimationFrame(() => { second = requestAnimationFrame(() => setMountScene(true)); });
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); };
  }, []);
  const track = useRef(null);
  const systemReduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const reduce = systemReduced;
  const [district, setDistrict] = useState(null), [zoom,setZoom] = useState(1);
  const selection = CITY_DISTRICTS.find(item => item.id === district);
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end start'] });

  return (
    <section ref={track} className={styles.heroTrack} aria-label="Find your next property">
      <div className={styles.heroSticky}>
        <div className={styles.heroGrid}>
          <m.div className={styles.heroCopy} >
            <p className={styles.eyebrow}>Noida · Greater Noida · Yamuna Expressway</p>
            <h1>A place to <span>build more.</span></h1>
            <p className={styles.heroDescription}>Explore residential plots, apartments and commercial spaces across Noida Sector 76, Greater Noida, Gaur Yamuna City and the Jewar Airport corridor, with trusted local guidance.</p>
            <div className={styles.heroActions}>
              <a href="#areas" className={styles.primaryButton}>Explore areas <Icon name="arrow-down" /></a>
              <Link href="/properties" className={styles.textLink}>View properties <Icon name="arrow-up-right-from-square" /></Link>
            </div>
          </m.div>
          <figure className={`${styles.sceneFigure} ${styles.cityFigure}`}>
            <div className={`${styles.sceneStage} ${styles.cityStage}`} role="group" aria-label="An illustrative airport-side city with homes, plots, a shopping mall, a large park and a street market.">
              <CityPoster theme={theme} />
              {mountScene && <ArchitectureScene kind="city" progress={scrollYProgress} reduceMotion={Boolean(reduce)} paused={paused} selectedDistrict={district} onDistrictSelect={setDistrict} zoom={zoom} />}
              {selection && <div className={styles.cityPopover}><button type="button" onClick={()=>setDistrict(null)} aria-label="Close district details">×</button><strong>{selection.label}</strong><Link href={selection.href}>{selection.action}<Icon name="arrow-up-right-from-square" /></Link></div>}
            </div>
            {/* Outside the overscanned stage so it stays on screen at every width. */}
            <div className={styles.cityZoom} role="group" aria-label="City map zoom"><button type="button" aria-label="Zoom out city" disabled={zoom<=1} onClick={()=>setZoom(value=>Math.max(1,value-.15))}>−</button><button type="button" aria-label="Zoom in city" disabled={zoom>=1.45} onClick={()=>setZoom(value=>Math.min(1.45,value+.15))}>+</button></div>
            <m.figcaption className={styles.sceneCaption} >
              <span><span className={styles.captionLine} />Drag to turn · double-click to reset</span>
              {!systemReduced && <button type="button" onClick={() => setPaused(value => !value)} aria-pressed={paused}>
                <Icon name={paused ? 'play' : 'pause'} />{paused ? 'Resume 3D motion' : 'Pause 3D motion'}
              </button>}
            </m.figcaption>
          </figure>
        </div>
        <div className={styles.heroBottom} aria-hidden="true" />
      </div>
    </section>
  );
}

function ContentImage({ src, alt, className, eager = false, fallback }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return fallback;
  return <img draggable={false} className={className} src={contentImageUrl(src, 1200)}
    srcSet={contentImageSrcSet(src, [400, 768, 1000, 1200])} sizes="(max-width: 767px) 90vw, (max-width: 1440px) 50vw, 720px" alt={alt} width="1200" height="900"
    loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} />;
}

function AreaExplorer({ areas, available, projectGuides }) {
  const [areaKey, setAreaKey] = useState(areas[0]?.key || '');
  const [subId, setSubId] = useState(areas[0]?.subAreas?.[0]?.id || null);
  const [query, setQuery] = useState('');
  const area = areas.find(a => a.key === areaKey) || areas[0];
  const selected = area?.subAreas.find(s => s.id === subId) || area?.subAreas[0];
  const subareas = (area?.subAreas || []).filter(s => s.title.toLowerCase().includes(query.toLowerCase()));
  const selectedImage = selected?.image || selected?.societies.find(s => s.image)?.image;
  const totalCommunities = areas.reduce((n, a) => n + a.subAreas.reduce((sum, s) => sum + s.societies.length, 0), 0);
  const selectArea = e => { setAreaKey(e.target.value); setSubId(null); setQuery(''); };

  return (
    <section id="areas" className={`${styles.section} ${styles.areas}`} aria-labelledby="areas-heading">
      <Reveal className={styles.sectionHeading}>
        <span className={styles.sectionKicker}>Our areas</span>
        <h2 id="areas-heading">A better feel<br />for your next address.</h2>
        <p>Get to know the locations, sectors and communities before you make your move.</p>
      </Reveal>
      {!area ? <div className={styles.emptyState}><Icon name="map-location-dot" /><h3>{available ? 'New areas are on the way.' : 'Let’s find the right area together.'}</h3><p>Contact our team for current locations and availability.</p><Link href="/contact" className={styles.textLink}>Contact <Icon name="arrow-right" /></Link></div> :
        <Reveal className={styles.explorer}>
          <div className={styles.areaSidebar}>
            <div className={styles.areaTitle}>
              <Icon name="location-dot" />
              {areas.length > 1 ? <label className={styles.areaSelect}>Select an area<CustomSelect aria-label="Select an area" value={area.key} onChange={selectArea}>{areas.map(a => <option key={a.key} value={a.key}>{a.name}</option>)}</CustomSelect></label> : <h3>{area.name}</h3>}
            </div>
            <label className={styles.searchLabel} htmlFor="area-search">Find a sector or community</label>
            <div className={styles.searchInput}><Icon name="magnifying-glass" /><input id="area-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search locations" autoComplete="off" /></div>
            <div className={styles.sectorList} aria-label="Locations">
              {subareas.map(sub => <button type="button" key={sub.id} className={`${styles.sectorButton} ${selected?.id === sub.id ? styles.sectorActive : ''}`}
                aria-pressed={selected?.id === sub.id} onClick={() => setSubId(sub.id)}>
                <span>{sub.title}</span><Icon name="arrow-up-right-from-square" />
              </button>)}
              {subareas.length === 0 && <p className={styles.noResults} role="status">No matching locations. Try another name.</p>}
            </div>
            <Link href={areaPath(area.key)} className={styles.areaProperties}>View properties in {area.name} <Icon name="arrow-right" /></Link>
          </div>
          <div className={styles.areaDetail}>
            <LayeredMap>
              <div className={styles.mapFrame}>
                <ContentImage key={selectedImage || selected?.id} src={selectedImage} alt={`${selected?.title || area.name} area reference`} className={styles.areaImage}
                  fallback={<div className={styles.mapUnavailable}><Icon name="map-location-dot" /><span>Explore {selected?.title || area.name}</span></div>} />
              </div>
            </LayeredMap>
            <div className={styles.areaDetailCaption} aria-live="polite" aria-atomic="true">
              <div><span className={styles.areaParent}>{area.name}</span><h3>{selected?.title || area.name}</h3></div>
              {selected && <Link href={subAreaPath(area.key, selected)} className={styles.roundLink} aria-label={`Explore ${selected.title}`}><Icon name="arrow-up-right-from-square" /></Link>}
            </div>
            {selected?.description && <p className={styles.areaDescription}>{selected.description}</p>}
          </div>
        </Reveal>}
      {totalCommunities > 0 && <div className={styles.areaNote}><span>{totalCommunities} communities to explore</span><p>Real places. A clearer perspective.</p></div>}
      {areas.length > 0 && (
        <nav className={styles.areaDirectory} aria-label="Browse all NCR locations and sectors">
          <span className={styles.areaDirectoryLabel}>Explore directly by location</span>
          <div className={styles.areaDirectoryLinks}>
            {projectGuides.map((guide) => (
              <Link key={guide.href} href={guide.href} className={styles.areaDirectoryChip}>{guide.title}</Link>
            ))}
            {areas.map((item) => (
              <Link key={`area-${item.key}`} href={areaPath(item.key)} className={styles.areaDirectoryChip}>
                {item.name} properties
              </Link>
            ))}
            {areas.flatMap((item) =>
              item.subAreas.slice(0, 8).map((sub) => (
                <Link
                  key={`sub-${item.key}-${sub.id}`}
                  href={subAreaPath(item.key, sub)}
                  className={styles.areaDirectoryChip}
                >
                  {sub.title}
                </Link>
              ))
            )}
          </div>
        </nav>
      )}
    </section>
  );
}

function Properties({ properties: initialProperties, available: initiallyAvailable }) {
  const { properties, available } = usePublishedProperties(initialProperties, initiallyAvailable);
  return <section id="properties" className={`${styles.section} ${styles.propertySection}`} aria-labelledby="properties-heading">
    <Reveal className={styles.sectionHeading}><h2 id="properties-heading">Find your place.<br />Take a look around.</h2><p>A winding route through our available properties. Pick a marker and see where it takes you.</p></Reveal>
    {properties.length > 0 && <PropertyMap properties={properties} />}
    {properties.length === 0 && <div className={styles.emptyState}><h3>{available ? 'Your next opportunity is on its way.' : 'Looking for something specific?'}</h3><p>Our team can help with the latest property availability.</p><Link href="/contact" className={styles.textLink}>Contact <Icon name="arrow-right" /></Link></div>}
    <Reveal className={styles.propertiesFooter}><Link href="/properties" className={styles.secondaryButton}>View all properties <Icon name="arrow-right" /></Link></Reveal>
  </section>;
}

function Guidance() {
  const [active, setActive] = useState(0);
  const steps = [
    { title: 'Start with your plans.', body: 'A home, a plot, a commercial space. Tell us what you are looking for and what matters most to you.', icon: 'compass-drafting' },
    { title: 'Get to know the place.', body: 'Explore the area, review property details and arrange a visit with our team. Bring your questions.', icon: 'map-location-dot' },
    { title: 'Make an informed move.', body: 'Discuss availability and the next steps with local people who know the area.', icon: 'key' },
  ];
  return <section className={`${styles.section} ${styles.guidance}`} aria-labelledby="guidance-heading">
    <div className={styles.guidanceVisual}><GuidanceKeys /></div>
    <div className={styles.guidanceContent}>
    <Reveal className={styles.guidanceIntro}><span className={styles.sectionKicker}>The Pawan Buildhome approach</span><h2 id="guidance-heading">Property is personal.<br />So is our guidance.</h2><p>From your first question to a site visit, we help you see the whole picture.</p></Reveal>
    <Reveal className={styles.guidanceSteps}>
      {steps.map((step, index) => <div key={step.title} className={`${styles.guidanceStep} ${active === index ? styles.guidanceActive : ''}`}>
        <h3><button type="button" onClick={() => setActive(active === index ? null : index)} aria-expanded={active === index} aria-controls={`guidance-${index}`}><Icon name={step.icon} /><span>{step.title}</span><Icon name={active === index ? 'minus' : 'plus'} /></button></h3>
        <div id={`guidance-${index}`} hidden={active !== index}><p>{step.body}</p></div>
      </div>)}
    </Reveal>
    <Link href="/contact" className={styles.textLink}>Talk about your next move <Icon name="arrow-up-right-from-square" /></Link>
    </div>
  </section>;
}

function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <section id="faq" className={`${styles.section} ${styles.faqSection}`} aria-labelledby="faq-heading">
      <Reveal className={styles.sectionHeading}>
        <span className={styles.sectionKicker}>Common questions</span>
        <h2 id="faq-heading">Buying property in Noida &amp; Yamuna Expressway.</h2>
        <p>Clear answers on locations, site visits, and residential or commercial options across NCR.</p>
      </Reveal>
      <div className={styles.faqList}>
        {HOME_FAQS.map((item, index) => (
          <div key={item.question} className={`${styles.guidanceStep} ${openIndex === index ? styles.guidanceActive : ''}`}>
            <h3>
              <button
                type="button"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                aria-expanded={openIndex === index}
                aria-controls={`faq-panel-${index}`}
              >
                <span>{item.question}</span>
                <Icon name={openIndex === index ? 'minus' : 'plus'} />
              </button>
            </h3>
            <div id={`faq-panel-${index}`} hidden={openIndex !== index}>
              <p>{item.answer}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function LandingPage({ content, projectGuides = [] }) {
  const { theme, changeTheme } = useSiteTheme();
  return <LazyMotion features={domAnimation} strict>
    <div id="top" className={styles.landing} data-theme={theme}>
      <Navigation theme={theme} onThemeChange={changeTheme} />
      <main id="landing-content">
        <Hero theme={theme} />
        <AreaExplorer areas={content.areas} available={content.available.areas} projectGuides={projectGuides} />
        <PropertyWorld />
        <Properties properties={content.properties} available={content.available.properties} />
        <Guidance />
        <FaqSection />
      </main>
      <Footer />
    </div>
  </LazyMotion>;
}
