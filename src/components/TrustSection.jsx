import { BadgeCheck, Factory, Gem, HandCoins, Truck, Wrench } from 'lucide-react';

const HIGHLIGHTS = [
  { icon: Factory, title: 'In-house Manufacturing', text: 'Every piece is built in our own Lahore workshop by skilled craftsmen.' },
  { icon: Gem, title: 'Premium Materials', text: 'Solid Kail & Sheesham wood, compressed MDF and premium laminates.' },
  { icon: HandCoins, title: 'Affordable Prices', text: 'Factory-direct pricing — no middlemen, no showroom mark-ups.' },
  { icon: Truck, title: 'Free Lahore Delivery', text: 'Free home delivery anywhere within Lahore city.' },
  { icon: Wrench, title: 'Professional Fitting', text: 'Our team assembles and fits your furniture at your home.' },
  { icon: BadgeCheck, title: 'Quality Assurance', text: 'Guarantee on wood structures against termites and polish fading.' },
];

/** "Why choose us" business highlights grid. */
export default function TrustSection() {
  return (
    <section className="section trust" aria-labelledby="trust-title">
      <div className="container">
        <header className="section-head">
          <p className="eyebrow">Why choose us</p>
          <h2 id="trust-title">Quality you can feel, prices you will love</h2>
        </header>
        <div className="trust-grid">
          {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
            <div className="trust-item" key={title}>
              <span className="trust-icon">
                <Icon size={26} aria-hidden="true" />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
