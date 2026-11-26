import { Link } from 'react-router-dom';
import { Check, Factory, Paintbrush, ShieldCheck, Trees, Truck } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import SmartImage from '../components/SmartImage';

const MATERIALS = [
  { icon: Trees, title: 'Solid Kail Wood', text: 'Strong, lightweight Himalayan wood ideal for frames and structures.' },
  { icon: Trees, title: 'Sheesham / Tali Wood', text: 'Dense hardwood with a beautiful natural grain, built to last generations.' },
  { icon: Factory, title: 'Compressed MDF & Laminate', text: 'Stable, moisture-resistant boards with premium laminate finishes.' },
  { icon: Paintbrush, title: 'Duco Paint', text: 'Smooth, durable lacquer finish available in any colour you like.' },
  { icon: Paintbrush, title: 'Traditional Walnut Polish', text: 'Rich hand-rubbed polish that highlights the natural wood grain.' },
  { icon: ShieldCheck, title: 'Guarantee', text: 'Warranty on wood structures against termites and polish fading.' },
];

const GALLERY = [
  { src: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=600&q=70&auto=format&fit=crop', alt: 'Finished bedroom with a tufted panel bed' },
  { src: 'https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=600&q=70&auto=format&fit=crop', alt: 'Sectional sofa in a bright living room' },
  { src: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=600&q=70&auto=format&fit=crop', alt: 'Solid wood dining table set' },
  { src: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=600&q=70&auto=format&fit=crop', alt: 'Upholstered accent chair' },
];

export default function About() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'About Us' }]} />
          <p className="eyebrow">Our Story</p>
          <h1>Lahore’s furniture makers, from workshop to your home</h1>
          <p>glitchX studio designs and manufactures every piece in-house — so you get better quality at a better price.</p>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <SmartImage
            src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200&q=75&auto=format&fit=crop"
            alt="Living room furnished with glitchX studio sofas and tables"
          />
          <div>
            <p className="eyebrow">Who we are</p>
            <h2>Crafting comfort in Lahore, Punjab</h2>
            <p>
              Based in Lahore, Punjab, Pakistan, we are a family-run furniture manufacturer. All of our beds, sofas,
              chairs and tables are built in our own workshop by skilled carpenters, upholsterers and polish masters.
            </p>
            <p>
              Because we manufacture everything in-house — with no middlemen or showroom mark-ups — we can offer
              lower prices than our competitors without ever compromising on quality.
            </p>
            <ul className="check-list">
              <li><Check size={18} aria-hidden="true" /> 100% in-house manufacturing</li>
              <li><Check size={18} aria-hidden="true" /> Premium quality assurance on every piece</li>
              <li><Check size={18} aria-hidden="true" /> Custom sizes and colours on request</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="materials-title">
        <div className="container">
          <header className="section-head">
            <p className="eyebrow">Materials & Finishes</p>
            <h2 id="materials-title">Built from honest, lasting materials</h2>
          </header>
          <div className="card-grid">
            {MATERIALS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="info-card">
                <span className="trust-icon"><Icon size={24} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container split reverse">
          <SmartImage
            src="https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=1200&q=75&auto=format&fit=crop"
            alt="Bedroom set delivered and fitted at a customer's home"
          />
          <div>
            <p className="eyebrow">Delivery & Fitting</p>
            <h2>Free delivery and professional fitting in Lahore</h2>
            <p>
              We deliver free of charge anywhere within Lahore, and our team assembles and fits your furniture at
              your home so it’s ready to use the same day.
            </p>
            <div className="notice">
              <Truck size={16} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-3px' }} /> Customers
              outside Lahore are welcome too — additional labour and long-distance fuel charges may apply.
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="gallery-title">
        <div className="container">
          <header className="section-head">
            <p className="eyebrow">Gallery</p>
            <h2 id="gallery-title">A glimpse of our work</h2>
          </header>
          <div className="gallery-grid">
            {GALLERY.map((g) => (
              <SmartImage key={g.src} src={g.src} alt={g.alt} />
            ))}
          </div>
          <div className="center-cta">
            <Link to="/contact" className="btn btn-primary">Visit or contact us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
