'use client';
import BrandIcon from './BrandIcon';
import { buildWhatsAppUrl } from '@/lib/seo';
import './WhatsAppButton.css';

export default function WhatsAppButton() {
  const href = buildWhatsAppUrl(
    'Hi Pawan Buildhome, I would like to enquire about plots, flats, or commercial properties in Noida / Greater Noida / Yamuna Expressway.'
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-float"
      aria-label="Chat with Pawan Buildhome on WhatsApp"
      title="Chat on WhatsApp"
    >
      <BrandIcon className="fa-brands fa-whatsapp" aria-hidden="true" />
      <span>WhatsApp</span>
    </a>
  );
}
