import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Hammer, Truck } from 'lucide-react';
import { BUSINESS } from '../config/business';

/**
 * Home page hero.
 * Background = furniture photo + warm gradient overlay + animated wood-grain
 * shapes, readable in both light and dark mode.
 */
export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-bg" aria-hidden="true" />
      <div className="hero-overlay" aria-hidden="true" />
      {/* floating decorative shapes */}
      <div className="hero-shapes" aria-hidden="true">
        <span className="shape s1" />
        <span className="shape s2" />
        <span className="shape s3" />
        <span className="shape s4" />
      </div>

      <div className="container hero-content">
        <p className="eyebrow">Manufacturers · Lahore, Pakistan</p>
        <h1 id="hero-title" className="hero-title">
          GLITCHX
          <span>STUDIO</span>
        </h1>
        <p className="hero-sub">{BUSINESS.tagline}</p>
        <p className="hero-text">
          We design and manufacture high-quality beds, sofas, chairs and tables in our own Lahore
          workshop — using solid Kail and Sheesham wood, premium boards and expert finishes. Factory-direct
          prices, free delivery and professional fitting across Lahore.
        </p>
        <div className="hero-cta">
          <Link to="/category/sofas" className="btn btn-primary btn-lg">
            Shop Now <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <a href="#categories" className="btn btn-ghost btn-lg">
            Explore Categories
          </a>
        </div>
        <ul className="hero-points">
          <li>
            <Hammer size={18} aria-hidden="true" /> In-house manufacturing
          </li>
          <li>
            <Truck size={18} aria-hidden="true" /> Free Lahore delivery
          </li>
          <li>
            <BadgeCheck size={18} aria-hidden="true" /> Termite & polish guarantee
          </li>
        </ul>
      </div>
    </section>
  );
}
