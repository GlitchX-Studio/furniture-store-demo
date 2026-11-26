import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PhoneCall } from 'lucide-react';
import Hero from '../components/Hero';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import TrustSection from '../components/TrustSection';
import QuickViewModal from '../components/QuickViewModal';
import ContactModal from '../components/ContactModal';
import { CATEGORIES } from '../data/categories';
import { getFeaturedProducts, getProductsByCategory } from '../utils/helpers';

const featured = getFeaturedProducts();

export default function Home() {
  const [quickView, setQuickView] = useState(null);
  const [callbackOpen, setCallbackOpen] = useState(false);

  return (
    <>
      <Hero />

      {/* ---------- Categories ---------- */}
      <section id="categories" className="section" aria-labelledby="cat-title">
        <div className="container">
          <header className="section-head">
            <p className="eyebrow">Our Collections</p>
            <h2 id="cat-title">Furniture for every corner of your home</h2>
            <p>Choose a collection to explore designs, colours and live pricing.</p>
          </header>
          <div className="category-grid">
            {CATEGORIES.map((cat) => (
              <CategoryCard key={cat.slug} category={cat} count={getProductsByCategory(cat.slug).length} />
            ))}
          </div>
        </div>
      </section>

      <div className="section-alt">
        <TrustSection />
      </div>

      {/* ---------- Featured products (hidden until a product has "featured": true) ---------- */}
      {featured.length > 0 && (
      <section className="section" aria-labelledby="featured-title">
        <div className="container">
          <header className="section-head">
            <p className="eyebrow">Featured</p>
            <h2 id="featured-title">Customer favourites</h2>
            <p>Hand-picked best sellers, made to order in your choice of colour.</p>
          </header>
          <div className="product-grid">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} onQuickView={setQuickView} />
            ))}
          </div>
          <div className="center-cta">
            <Link to="/category/beds" className="btn btn-ghost">
              Browse all furniture
            </Link>
          </div>
        </div>
      </section>
      )}

      {/* ---------- Call-back banner ---------- */}
      <section className="section section-alt" aria-labelledby="cta-title">
        <div className="container">
          <div className="hours-card">
            <h2 id="cta-title">Need help choosing the right piece?</h2>
            <p>Our team will guide you on sizes, materials, colours and pricing — free of charge.</p>
            <div className="btn-row">
              <button type="button" className="btn btn-light" onClick={() => setCallbackOpen(true)}>
                <PhoneCall size={18} aria-hidden="true" /> Request a Call Back
              </button>
              <Link to="/contact" className="btn btn-ghost" style={{ borderColor: '#f6d29a', color: '#f6d29a' }}>
                Visit Our Showroom
              </Link>
            </div>
          </div>
        </div>
      </section>

      <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />
      <ContactModal open={callbackOpen} onClose={() => setCallbackOpen(false)} />
    </>
  );
}
