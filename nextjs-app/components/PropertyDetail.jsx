'use client';
import BrandIcon from './BrandIcon';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { contentImageUrl, contentImageSrcSet } from '@/lib/image-url.mjs';
import { buildWhatsAppUrl } from '@/lib/seo';
import './PropertyDetail.css';

const PropertyDetail = ({ property, areaName, areaUrl, project }) => {
  const router = useRouter();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [failedImages, setFailedImages] = useState({});

  const nextImage = () => {
    if (property?.images?.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % property.images.length);
    }
  };

  const prevImage = () => {
    if (property?.images?.length > 1) {
      setCurrentImageIndex((prev) => (prev - 1 + property.images.length) % property.images.length);
    }
  };

  const goToImage = (index) => {
    setCurrentImageIndex(index);
  };

  const openImageInNewTab = () => {
    if (property?.images && property.images.length > 0) {
      const imageUrl = property.images[currentImageIndex];
      window.open(imageUrl, '_blank');
    }
  };

  const currentImageUrl = property.images && property.images.length > 0
    ? property.images[currentImageIndex]
    : null;

  const hasExternalLinks = (property.links?.acres99 && property.links.acres99.trim() !== '') ||
                           (property.links?.magicbricks && property.links.magicbricks.trim() !== '');

  const whatsappHref = buildWhatsAppUrl(
    `Hi Pawan Buildhome, I'm interested in "${property.title}" (${property.price || 'price on request'}) located at ${property.location || areaName || 'NCR'}. Please share details and site visit availability.`
  );

  return (
    <div className="property-detail-page">
      <div className="container">
        {/* Breadcrumbs */}
        <nav className="seo-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/properties">Properties</Link>
          {areaUrl && (
            <>
              <span aria-hidden="true">/</span>
              <Link href={areaUrl}>{areaName}</Link>
            </>
          )}
          {project && (
            <>
              <span aria-hidden="true">/</span>
              <Link href={project.href}>{project.name}</Link>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span aria-current="page">{property.title}</span>
        </nav>

        {/* Back Button */}
        <div className="back-navigation">
          <button
            type="button"
            className="back-btn"
            onClick={() => window.history.length > 1 ? router.back() : router.push('/properties')}
          >
            <BrandIcon className="fas fa-arrow-left" />
            Back to Properties
          </button>
        </div>

        {/* Property Header */}
        <div className="property-header">
          <div className="property-title-section">
            <h1>{property.title}</h1>
            <div className="property-location">
              <BrandIcon className="fas fa-map-marker-alt" />
              {property.location}
            </div>
            {areaUrl ? (
              <Link href={areaUrl} className="property-area-badge">
                <BrandIcon className="fas fa-building" />
                {areaName}
              </Link>
            ) : (
              <div className="property-area-badge">
                <BrandIcon className="fas fa-building" />
                {areaName}
              </div>
            )}
          </div>
          <div className="property-price-section">
            <div className="property-price">{property.price}</div>
          </div>
        </div>

        {/* Property Images Gallery */}
        <div className="property-gallery">
          {property.images && property.images.length > 0 ? (
            <>
              <div className="main-image-container">
                {failedImages[currentImageUrl] ? <div className="image-empty" data-nosnippet="">Image unavailable</div> : <img
                  src={contentImageUrl(currentImageUrl, 1600)}
                  srcSet={contentImageSrcSet(currentImageUrl, [400, 768, 1024, 1280, 1600])}
                  sizes="(min-width: 1440px) 1296px, 90vw"
                  decoding="async"
                  fetchPriority="high"
                  alt={`${property.title}${property.location ? ` in ${property.location}` : ''} — Photo ${currentImageIndex + 1}`}
                  className="main-image"
                  onError={() => setFailedImages(old => ({ ...old, [currentImageUrl]: true }))}
                />}

                <button
                  type="button"
                  className="open-image-btn"
                  onClick={openImageInNewTab}
                  title="Open image in new tab"
                  aria-label="Open full-size image in new tab"
                >
                  <BrandIcon className="fas fa-external-link-alt" />
                </button>

                {property.images.length > 1 && (
                  <>
                    <button type="button" className="gallery-nav gallery-prev" aria-label="Previous photo" onClick={prevImage}>
                      <BrandIcon className="fas fa-chevron-left" />
                    </button>
                    <button type="button" className="gallery-nav gallery-next" aria-label="Next photo" onClick={nextImage}>
                      <BrandIcon className="fas fa-chevron-right" />
                    </button>
                  </>
                )}

                <div className="image-counter">
                  {currentImageIndex + 1} / {property.images.length}
                </div>
              </div>

              {property.images.length > 1 && (
                <div className="thumbnail-gallery">
                  {property.images.map((image, index) => {
                    const thumbnailUrl = image;
                    return (
                      <button
                        type="button"
                        aria-label={`Show photo ${index + 1}`}
                        aria-pressed={index === currentImageIndex}
                        key={index}
                        className={`thumbnail ${index === currentImageIndex ? 'active' : ''}`}
                        onClick={() => goToImage(index)}
                      >
                        <img
                          src={contentImageUrl(thumbnailUrl, 180)}
                          decoding="async"
                          loading="lazy"
                          alt={`${property.title} — Thumbnail ${index + 1}`}
                          onError={e => { e.currentTarget.style.visibility = 'hidden'; }}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <div className="no-images" data-nosnippet="">
              <BrandIcon className="fas fa-image" />
              <p>No images available for this property</p>
            </div>
          )}
        </div>

        {/* Property Details Grid */}
        <div className="property-details-grid">
          <div className="property-main-details">
            <div className="detail-section">
              <h2>Property Features</h2>
              <div className="features-grid">
                {property.beds > 0 && (
                  <div className="feature-item">
                    <BrandIcon className="fas fa-bed" />
                    <span>{property.beds} Bedrooms</span>
                  </div>
                )}
                {property.baths > 0 && (
                  <div className="feature-item">
                    <BrandIcon className="fas fa-bath" />
                    <span>{property.baths} Bathrooms</span>
                  </div>
                )}
                {property.area && (
                  <div className="feature-item">
                    <BrandIcon className="fas fa-expand-arrows-alt" />
                    <span>{property.area}</span>
                  </div>
                )}
                {property.isPlot && (
                  <div className="feature-item">
                    <BrandIcon className="fas fa-draw-polygon" />
                    <span>{property.propertyType === 'commercial' ? 'Commercial plot' : 'Residential plot'}</span>
                  </div>
                )}
                {!property.isPlot && property.propertyType === 'commercial' && (
                  <div className="feature-item">
                    <BrandIcon className="fas fa-building" />
                    <span>Commercial Space</span>
                  </div>
                )}
                {!property.isPlot && property.propertyType === 'residential' && (
                  <div className="feature-item">
                    <BrandIcon className="fas fa-users" />
                    <span>Residential</span>
                  </div>
                )}
              </div>
            </div>

            {property.description && (
              <div className="detail-section">
                <h2>Description</h2>
                <p className="property-description">{property.description}</p>
              </div>
            )}
            {project && (
              <div className="detail-section">
                <h2>About the project</h2>
                <Link className="seo-chip-link" href={project.href}>Explore {project.name} and compare listings</Link>
              </div>
            )}

            {property.features && property.features.length > 0 && (
              <div className="detail-section">
                <h2>Additional Features</h2>
                <div className="features-list">
                  {property.features.map((feature, index) => (
                    <div key={index} className="feature-tag">
                      <BrandIcon className="fas fa-check" />
                      {feature}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="property-sidebar">
            <div className="contact-card">
              <h3>Interested in this property?</h3>
              <p>Contact Pawan Buildhome for floor plans, pricing details, and a guided site visit.</p>

              <div className="contact-actions">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary contact-btn"
                >
                  <BrandIcon className="fa-brands fa-whatsapp" />
                  Enquire on WhatsApp
                </a>

                <Link href="/contact" className="btn btn-outline contact-btn-secondary">
                  <BrandIcon className="fas fa-envelope" />
                  Send Enquiry Form
                </Link>

                <div className="contact-info">
                  <a href="tel:+919811186086" className="contact-item contact-item-button">
                    <BrandIcon className="fas fa-phone" />
                    <span>+91-9811186086</span>
                  </a>
                  <a href="mailto:pawan127jitendra@gmail.com" className="contact-item contact-item-button">
                    <BrandIcon className="fas fa-envelope" />
                    <span>pawan127jitendra@gmail.com</span>
                  </a>
                </div>
              </div>
            </div>

            {hasExternalLinks && (
              <div className="external-links-card">
                <h3>View on Other Platforms</h3>
                <div className="external-links">
                  {property.links?.acres99 && (
                    <a
                      href={property.links.acres99}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="external-link"
                    >
                      <BrandIcon className="fas fa-external-link-alt" />
                      View on 99acres
                    </a>
                  )}
                  {property.links?.magicbricks && (
                    <a
                      href={property.links.magicbricks}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="external-link"
                    >
                      <BrandIcon className="fas fa-external-link-alt" />
                      View on MagicBricks
                    </a>
                  )}
                </div>
              </div>
            )}

            <div className="property-info-card">
              <h3>Property Information</h3>
              <div className="info-grid">
                <div className="info-item">
                  <span className="label">Property Type:</span>
                  <span className="value">
                    {property.propertyType === 'commercial' ? 'Commercial' : 'Residential'}{property.isPlot ? ' plot' : ''}
                  </span>
                </div>
                <div className="info-item">
                  <span className="label">Area:</span>
                  <span className="value">{areaName}</span>
                </div>
                <div className="info-item">
                  <span className="label">Status:</span>
                  <span className="value">{property.isActive === false ? 'No longer listed' : 'Listed for enquiry'}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetail;
