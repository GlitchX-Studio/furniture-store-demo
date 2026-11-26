import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { LogoMark } from './Logo';
import { FacebookIcon, InstagramIcon, TiktokIcon, WhatsAppIcon, YoutubeIcon } from './Icons';
import { BUSINESS } from '../config/business';
import { CATEGORIES } from '../data/categories';
import { buildWhatsAppUrl } from '../utils/helpers';

/** Premium, theme-aware site footer. */
export default function Footer() {
  const year = new Date().getFullYear();
  const socials = [
    { label: 'Facebook', href: BUSINESS.social.facebook, Icon: FacebookIcon },
    { label: 'Instagram', href: BUSINESS.social.instagram, Icon: InstagramIcon },
    { label: 'YouTube', href: BUSINESS.social.youtube, Icon: YoutubeIcon },
    { label: 'TikTok', href: BUSINESS.social.tiktok, Icon: TiktokIcon },
  ];

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" className="footer-logo" aria-label="Home">
            <LogoMark size={48} />
            <span>
              <strong>GLITCHX</strong>
              <small>STUDIO</small>
            </span>
          </Link>
          <p>
            Manufacturers of premium beds, sofas, chairs and tables in Lahore. Crafted in-house from solid
            wood and premium boards — delivered and fitted free across Lahore.
          </p>
          <div className="socials">
            {socials.map(({ label, href, Icon }) => (
              <a key={label} href={href} aria-label={`${label} (coming soon)`} title={label} onClick={(e) => href === '#' && e.preventDefault()}>
                <Icon />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="footer-title">Quick Links</h3>
          <ul className="footer-links">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/helpline">Helpline</Link></li>
            <li><Link to="/contact">Contact Us</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="footer-title">Categories</h3>
          <ul className="footer-links">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link to={`/category/${c.slug}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="footer-title">Get in Touch</h3>
          <ul className="footer-contact">
            <li>
              <Phone size={16} aria-hidden="true" />
              <a href={`tel:${BUSINESS.phoneRaw}`}>{BUSINESS.phoneDisplay}</a>
            </li>
            <li>
              <WhatsAppIcon size={16} />
              <a href={buildWhatsAppUrl(BUSINESS.messages.floating)} target="_blank" rel="noopener noreferrer">
                {BUSINESS.whatsappDisplay}
              </a>
            </li>
            <li>
              <Mail size={16} aria-hidden="true" />
              <a href={`mailto:${BUSINESS.email}`} className="break">{BUSINESS.email}</a>
            </li>
            <li>
              <MapPin size={16} aria-hidden="true" />
              <a href={BUSINESS.mapLinkUrl} target="_blank" rel="noopener noreferrer">{BUSINESS.address}</a>
            </li>
            <li>
              <Clock size={16} aria-hidden="true" />
              <span>{BUSINESS.workingHours}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          <p>© {year} {BUSINESS.name}. All rights reserved.</p>
          <p>Made with care in Lahore, Pakistan.</p>
        </div>
      </div>
    </footer>
  );
}
