import { Clock, HelpCircle, MapPin, Phone, Truck, Wrench } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import MapEmbed from '../components/MapEmbed';
import { WhatsAppIcon } from '../components/Icons';
import { BUSINESS } from '../config/business';
import { buildWhatsAppUrl } from '../utils/helpers';

const TOPICS = [
  { icon: HelpCircle, title: 'Furniture Selection', text: 'Help choosing sizes, styles, materials and colours.' },
  { icon: Phone, title: 'Pricing & Quotes', text: 'Custom quotations for full room sets and bulk orders.' },
  { icon: Truck, title: 'Delivery', text: 'Free delivery in Lahore; quotes for other cities.' },
  { icon: Wrench, title: 'After-sales Support', text: 'Fitting, repairs and guarantee claims for existing orders.' },
];

export default function Helpline() {
  const supportUrl = buildWhatsAppUrl(BUSINESS.messages.support);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Helpline' }]} />
          <p className="eyebrow">Customer Support</p>
          <h1>Helpline</h1>
          <p>Questions about an order, delivery or a product? Our support team is happy to help.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="hours-card">
            <Clock size={40} aria-hidden="true" style={{ margin: '0 auto 0.75rem', color: '#f6d29a' }} />
            <h2>Working Hours</h2>
            <p className="big">{BUSINESS.workingHours}</p>
            <p>Sunday closed · WhatsApp messages answered on the next working day</p>
            <div className="btn-row">
              <a href={`tel:${BUSINESS.phoneRaw}`} className="btn btn-light">
                <Phone size={18} aria-hidden="true" /> Call {BUSINESS.phoneDisplay}
              </a>
              <a href={supportUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
                <WhatsAppIcon size={18} /> WhatsApp Support
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="topics-title">
        <div className="container">
          <header className="section-head">
            <p className="eyebrow">How we can help</p>
            <h2 id="topics-title">Support topics</h2>
          </header>
          <div className="card-grid">
            {TOPICS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="info-card">
                <span className="trust-icon"><Icon size={24} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="visit-title">
        <div className="container contact-grid">
          <div>
            <p className="eyebrow">Visit us</p>
            <h2 id="visit-title">Showroom & workshop</h2>
            <div className="contact-list">
              <a className="contact-item" href={`tel:${BUSINESS.phoneRaw}`}>
                <span className="contact-icon"><Phone size={20} aria-hidden="true" /></span>
                <span><small>Phone</small><strong>{BUSINESS.phoneDisplay}</strong></span>
              </a>
              <a className="contact-item" href={supportUrl} target="_blank" rel="noopener noreferrer">
                <span className="contact-icon"><WhatsAppIcon size={20} /></span>
                <span><small>WhatsApp Support</small><strong>{BUSINESS.whatsappDisplay}</strong></span>
              </a>
              <a className="contact-item" href={BUSINESS.mapLinkUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${BUSINESS.address} in Google Maps`}>
                <span className="contact-icon"><MapPin size={20} aria-hidden="true" /></span>
                <span><small>Address · Open in Maps</small><strong>{BUSINESS.address}</strong></span>
              </a>
            </div>
          </div>
          <MapEmbed />
        </div>
      </section>
    </>
  );
}
