'use client';
import CustomSelect from './CustomSelect';
import BrandIcon from './BrandIcon';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { contentImageUrl, contentImageSrcSet } from '@/lib/image-url.mjs';
import { areaPath, buildWhatsAppUrl, societyPath } from '@/lib/seo';

function Photo({ src, alt, width = 1000, sizes, ...props }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return src && !failed ? <img src={contentImageUrl(src, width)} srcSet={sizes ? contentImageSrcSet(src, [400, 768, width]) : undefined} sizes={sizes} decoding="async" alt={alt} onError={() => setFailed(true)} {...props} /> : <span className="image-empty"><BrandIcon className="fas fa-draw-polygon" aria-hidden="true"  />Image not available</span>;
}

function SocietyDialog({ society, areaName, subAreaName, detailPath, onClose }) {
  const dialog = useRef(null), [index, setIndex] = useState(0);
  const images = [...(society.images || []).map(src => ({ src, label: 'Gallery' })), ...(society.mapImage ? [{ src: society.mapImage, label: 'Location map' }] : [])];
  useEffect(() => {
    const element = dialog.current, previousOverflow = document.body.style.overflow;
    element.showModal(); document.body.style.overflow = 'hidden';
    return () => { element.close(); document.body.style.overflow = previousOverflow; };
  }, []);
  const whatsappHref = buildWhatsAppUrl(
    `Hi Pawan Buildhome, I'd like details about ${society.name}${subAreaName ? ` in ${subAreaName}` : ''}${areaName ? `, ${areaName}` : ''}.`
  );
  return <dialog ref={dialog} className="neighbourhood-dialog" aria-labelledby="society-title" onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === e.currentTarget) { const rect = e.currentTarget.getBoundingClientRect(); if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) onClose(); } }}>
    <button autoFocus className="neighbourhood-close" aria-label="Close society details" onClick={onClose}><BrandIcon className="fas fa-xmark" aria-hidden="true"  /></button>
    <div className="neighbourhood-dialog-grid">
      <div className="neighbourhood-gallery">
        <div className="neighbourhood-gallery-photo"><Photo width={1600} src={images[index]?.src} alt={`${society.name} ${images[index]?.label || ''}`} /></div>
        {images.length > 0 && <div className="neighbourhood-gallery-tools"><span>{images[index].label} · {index + 1} / {images.length}</span><div>{images.length > 1 && <><button onClick={() => setIndex((index + images.length - 1) % images.length)} aria-label="Previous image"><BrandIcon className="fas fa-chevron-left" aria-hidden="true"  /></button><button onClick={() => setIndex((index + 1) % images.length)} aria-label="Next image"><BrandIcon className="fas fa-chevron-right" aria-hidden="true"  /></button></>}<a href={images[index].src} target="_blank" rel="noopener noreferrer" aria-label="Open full-size image"><BrandIcon className="fas fa-expand" aria-hidden="true"  /></a></div></div>}
        {images.length > 1 && <div className="neighbourhood-thumbnails">{images.map((image, i) => <button key={i} onClick={() => setIndex(i)} aria-pressed={i === index} aria-label={`Show ${image.label.toLowerCase()} ${i + 1}`}><Photo width={160} src={image.src} alt="" loading="lazy" /></button>)}</div>}
      </div>
      <div className="neighbourhood-dialog-copy"><span className="page-kicker">Get to know the place</span><h2 id="society-title">{society.name}</h2>{society.description && <p>{society.description}</p>}
        {society.amenities?.length > 0 && <><h3>Amenities &amp; features</h3><ul className="neighbourhood-amenities">{society.amenities.map((item, i) => <li key={i}>{item}</li>)}</ul></>}
        <div className="neighbourhood-dialog-actions">
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-primary"><BrandIcon className="fa-brands fa-whatsapp" aria-hidden="true" />WhatsApp enquiry</a>
          <Link href={detailPath} className="btn btn-outline" onClick={onClose}>Open project page</Link>
          <Link href="/contact" className="btn btn-outline" onClick={onClose}>Contact form</Link>
        </div>
      </div>
    </div>
  </dialog>;
}

export default function Societies({ areaKey, areaName, subArea }) {
  const [selected, setSelected] = useState(null);
  const [mapIndex, setMapIndex] = useState(0);
  const { title, description, societies } = subArea;
  const maps = societies.filter((society) => society.mapImage);
  const currentMap = maps[mapIndex];
  const mapImage = currentMap?.mapImage || subArea.mapImage || subArea.image;
  const areaUrl = areaPath(areaKey);

  return (
    <section className="societies-page">
      <div className="container">
        <nav className="seo-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href={areaUrl}>{areaName}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{title}</span>
        </nav>
        <div className="back-navigation">
          <Link href="/#areas" className="back-btn">
            <BrandIcon className="fas fa-arrow-left" aria-hidden="true" />All areas
          </Link>
        </div>
        <header className="section-title">
          <span className="page-kicker">{areaName}</span>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </header>
        {mapImage && (
          <section className="neighbourhood-map" aria-label="Location maps">
            <div className="neighbourhood-map-copy">
              <h2>Maps &amp; layouts</h2>
              {maps.length > 1 && (
                <>
                  <label htmlFor="neighbourhood-map">Choose a project map</label>
                  <CustomSelect id="neighbourhood-map" value={mapIndex} onChange={(event) => setMapIndex(Number(event.target.value))}>
                    {maps.map((society, index) => <option key={society.id} value={index}>{society.name}</option>)}
                  </CustomSelect>
                </>
              )}
              <a href={mapImage} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                Open full-size image <BrandIcon className="fas fa-expand" aria-hidden="true" />
              </a>
            </div>
            <div className="neighbourhood-map-image">
              <Photo width={1800} sizes="(max-width: 767px) 90vw, (max-width: 1440px) 55vw, 800px" fetchPriority="high" src={mapImage} alt={`${currentMap?.name || title} location reference in ${areaName}`} />
            </div>
          </section>
        )}
        <div className="neighbourhood-heading">
          <h2>Explore projects in {title}</h2>
          <span>{societies.length} {societies.length === 1 ? 'project' : 'projects'}</span>
        </div>
        {societies.length ? (
          <div className="neighbourhood-grid">
            {societies.map((society) => (
              <article id={`society-${society.id}`} className="neighbourhood-card" key={society.id}>
                <button type="button" className="neighbourhood-card-photo" onClick={() => setSelected(society)} aria-label={`Quick preview of ${society.name}`}>
                  <Photo sizes="(max-width: 767px) 90vw, (max-width: 1440px) 44vw, 630px" src={society.primaryDisplayImage} alt={`${society.name} — ${title}, ${areaName}`} loading="lazy" />
                </button>
                <h3>
                  <Link href={societyPath(areaKey, subArea, society)}>
                    {society.name}
                    <BrandIcon className="fas fa-arrow-up-right-from-square" aria-hidden="true" />
                  </Link>
                </h3>
                {society.description && <p>{society.description}</p>}
                {society.amenities.length > 0 && (
                  <ul className="neighbourhood-card-amenities" aria-label={`${society.name} highlights`}>
                    {society.amenities.slice(0, 4).map((amenity, index) => <li key={index}>{amenity}</li>)}
                  </ul>
                )}
                <Link className="neighbourhood-explore" href={societyPath(areaKey, subArea, society)} aria-label={`View details about ${society.name}`}>
                  View details <BrandIcon className="fas fa-arrow-right" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="catalogue-state">
            <h2>Project details are coming soon.</h2>
            <Link href="/contact" className="btn btn-primary">Talk to us</Link>
          </div>
        )}
        <aside className="seo-related-strip" aria-label="Next steps">
          <h2>Looking for properties in {areaName}?</h2>
          <div className="seo-chip-links">
            <Link href={areaUrl} className="seo-chip-link">View listings in {areaName}</Link>
            <Link href="/contact" className="seo-chip-link">Book a guided site visit</Link>
          </div>
        </aside>
        {selected && (
          <SocietyDialog
            key={selected.id}
            society={selected}
            areaName={areaName}
            subAreaName={title}
            detailPath={societyPath(areaKey, subArea, selected)}
            onClose={() => setSelected(null)}
          />
        )}
      </div>
    </section>
  );
}
