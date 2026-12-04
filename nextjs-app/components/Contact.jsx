'use client';
import CustomSelect from './CustomSelect';
import BrandIcon from './BrandIcon';
import React, { useState } from 'react';
import Link from 'next/link';
import useAreas from '@/hooks/useAreas';
import { officePath, SITE_INFO } from '@/lib/seo';
import './Contact.css';
import ContactOffice from './ContactOffice';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    interest: '',
    message: ''
  });
  
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  
  // Use published areas only
  const { areasArray, areasLoading, areasError } = useAreas({
    autoLoad: true,
    fallbackToDefault: false,
    enableCache: false
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    
    // Clear any previous error when user starts typing
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim() || !formData.message.trim()) {
      setSubmitError('Please fill in all required fields.');
      return;
    }
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setSubmitError('Please enter a valid email address.');
      return;
    }
    
    try {
      setSubmitting(true);
      setSubmitError(null);
      
      
      // Submit to backend API (same-origin Next.js API routes)
      const response = await fetch('/api/contacts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          interest: formData.interest.trim(),
          message: formData.message.trim()
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const responseData = await response.json();
      
      // Show success message
      setSubmitSuccess(true);
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        phone: '',
        interest: '',
        message: ''
      });
      
      // Hide success message after 5 seconds
      setTimeout(() => {
        setSubmitSuccess(false);
      }, 5000);
      
    } catch (error) {
      console.error('❌ Error submitting contact form:', error);
      
      // Handle different types of errors
      if (error.message.includes('404')) {
        setSubmitError('Contact service is temporarily unavailable. Please try again later.');
      } else if (error.message.includes('400')) {
        setSubmitError('Please check your information and try again.');
      } else if (error.message.includes('500')) {
        setSubmitError('Server error occurred. Please try again later.');
      } else if (error.message.includes('Failed to fetch')) {
        setSubmitError('Unable to connect to our servers. Please check your internet connection and try again.');
      } else {
        setSubmitError('Failed to send message. Please try again or contact us directly at pawan127jitendra@gmail.com');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const contactItems = [
    {
      icon: 'fas fa-envelope',
      title: 'Email Us',
      content: 'pawan127jitendra@gmail.com',
      href: 'mailto:pawan127jitendra@gmail.com',
      external: false,
    },
    {
      icon: 'fas fa-phone',
      title: 'Call Us',
      content: '+91-9811186086\n+91-9811186083\n0120-3244364',
      href: 'tel:+919811186086',
      external: false,
    },
    ...SITE_INFO.offices.map((office) => ({
      icon: 'fas fa-map-marker-alt',
      title: office.shortName,
      content: `${office.streetAddress}\n${office.addressLocality}, ${office.addressRegion} ${office.postalCode}`,
      href: office.mapsUrl,
      external: true,
    })),
    {
      icon: 'fas fa-clock',
      title: 'Working Hours',
      content: SITE_INFO.visitingHours,
      href: null,
      external: false,
    },
  ];

  // Render interest dropdown options
  const renderInterestOptions = () => {
    
    if (areasLoading) {
      return (
        <option value="" disabled>
          Loading areas...
        </option>
      );
    }

    if (areasError && areasArray.length === 0) {
      return (
        <option value="">Areas not available</option>
      );
    }

    return (
      <>
        <option value="">Select an area of interest</option>
        {areasArray.map((area) => (
          <option key={area.key} value={area.key}>
            {area.displayName}
          </option>
        ))}
      </>
    );
  };

  return (
    <div className="contact-page">
      <div className="container">
        <div className="contact-intro"><div className="section-title"><div className="contact-intro-copy">
          <span className="page-kicker">Contact</span><h1>Let’s talk about your next move.</h1>
          <p>A home, a plot, a space for your business. Tell us what you have in mind, or visit either of our offices.</p>
          </div><div className="contact-intro-actions"><a className="btn btn-primary" href="#contact-enquiry">Tell us your plans <BrandIcon className="fa-solid fa-arrow-down" aria-hidden="true"  /></a><a href="tel:+919811186086">Prefer a call?</a></div>
        </div><ContactOffice /></div>
        
        <div className="contact-grid">
          <div className="contact-info">
            <h2 id="about-the-team">About Pawan Buildhome</h2>
            <p>Our team publishes the property listings and buyer guides on this site. From our Noida and Gaur Yamuna City offices, we help buyers compare plots, check current availability and arrange site visits.</p>
            <div className="contact-items-wrapper">
              {contactItems.map((item, index) => (
                item.href ? (
                  <a
                    key={index}
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    className="contact-item contact-item-clickable"
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="contact-item-icon">
                      <BrandIcon className={item.icon} />
                    </div>
                    <div className="contact-item-content">
                      <h4>{item.title}</h4>
                      <p>{item.content}</p>
                    </div>
                  </a>
                ) : (
                  <div
                    key={index}
                    className="contact-item"
                    style={{ cursor: 'default' }}
                  >
                    <div className="contact-item-icon">
                      <BrandIcon className={item.icon} />
                    </div>
                    <div className="contact-item-content">
                      <h4>{item.title}</h4>
                      <p>{item.content}</p>
                    </div>
                  </div>
                )
              ))}
            </div>
            <nav className="seo-chip-links" aria-label="Office details">
              {SITE_INFO.offices.map((office) => (
                <Link key={office.id} href={officePath(office)} className="seo-chip-link">{office.shortName} details</Link>
              ))}
            </nav>
          </div>

          <div className="contact-form" id="contact-enquiry">
            <h3>What are you looking for?</h3>
            
            {submitSuccess && (
              <div className="form-message success" role="status">
                <BrandIcon className="fas fa-check-circle" />
                <p>Thank you for your message! We will get back to you soon.</p>
              </div>
            )}
            
            {submitError && (
              <div className="form-message error" role="alert">
                <BrandIcon className="fas fa-exclamation-circle" />
                <p>{submitError}</p>
              </div>
            )}
            
            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="name">Full Name *</label>
                <input
                  type="text"
                  id="name"
                  autoComplete="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={submitting}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address *</label>
                <input
                  type="email"
                  id="email"
                  autoComplete="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={submitting}
                  placeholder="Enter your email address"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number *</label>
                <input
                  type="tel"
                  id="phone"
                  autoComplete="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={submitting}
                  placeholder="Enter your phone number"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="interest">Area of Interest</label>
                <CustomSelect
                  id="interest"
                  name="interest"
                  value={formData.interest}
                  onChange={handleChange}
                  disabled={submitting}
                >
                  {renderInterestOptions()}
                </CustomSelect>
                {areasLoading && (
                  <small style={{ color: '#666', marginTop: '5px', display: 'block' }}>
                    <BrandIcon className="fas fa-spinner fa-spin" style={{ marginRight: '5px' }} />
                    Loading available areas...
                  </small>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="message">Message *</label>
                <textarea
                  id="message"
                  name="message"
                  rows="5"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us about your requirements..."
                  disabled={submitting}
                  required
                ></textarea>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary submit-btn"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <BrandIcon className="fas fa-spinner fa-spin" />
                    Sending Message...
                  </>
                ) : (
                  <>
                    <BrandIcon className="fas fa-paper-plane" />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
