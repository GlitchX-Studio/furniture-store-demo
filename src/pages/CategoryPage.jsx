import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { PackageSearch } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import { CATEGORIES, getCategory } from '../data/categories';
import { getProductsByCategory } from '../utils/helpers';

/**
 * One reusable page for every category:
 *   /category/beds  /category/sofas  /category/chairs  /category/tables
 * The selected subtype is kept in the URL (?type=...) so it can be shared.
 */
export default function CategoryPage() {
  const { slug } = useParams();
  const category = getCategory(slug);
  const [searchParams, setSearchParams] = useSearchParams();
  const [quickView, setQuickView] = useState(null);

  const activeType = searchParams.get('type') || 'All';

  const products = useMemo(() => {
    if (!category) return [];
    let list = getProductsByCategory(category.slug);
    if (activeType !== 'All') list = list.filter((p) => p.subtype === activeType);
    return list;
  }, [category, activeType]);

  // ---------- Category not found ----------
  if (!category) {
    return (
      <section className="container not-found">
        <p className="big-code">Oops</p>
        <h1>Category not found</h1>
        <p className="muted">We couldn’t find the category “{slug}”. Please choose one of our collections:</p>
        <div className="btn-row">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} to={`/category/${c.slug}`} className="btn btn-ghost">
              {c.name}
            </Link>
          ))}
        </div>
      </section>
    );
  }

  const selectType = (type) => {
    if (type === 'All') setSearchParams({});
    else setSearchParams({ type });
  };

  return (
    <>
      <section
        className={`page-hero category-hero ${category.mood}`}
        style={{ '--mood-img': `url(${category.image.replace('w=1000', 'w=1800')})` }}
      >
        <div className="container">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Categories' }, { label: category.name }]} />
          <p className="eyebrow">{category.tagline}</p>
          <h1>{category.name}</h1>
          <p>{category.description}</p>
        </div>
      </section>

      <section className="section" aria-label={`${category.name} products`}>
        <div className="container">
          <div className="filter-bar">
            {/* only show type filters when the category has more than one type */}
            <div className="subtype-nav" role="group" aria-label="Filter by type">
              {(category.subtypes.length > 1 ? ['All', ...category.subtypes] : []).map((type) => (
                <button
                  key={type}
                  type="button"
                  className={`chip ${activeType === type ? 'active' : ''}`}
                  aria-pressed={activeType === type}
                  onClick={() => selectType(type)}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <p className="result-note" aria-live="polite">
            Showing {products.length} {products.length === 1 ? 'design' : 'designs'}
            {activeType !== 'All' ? ` in ${activeType}` : ''}
          </p>

          {products.length ? (
            <div className="product-grid" key={activeType}>
              {products.map((p) => (
                <ProductCard key={p.id} product={p} onQuickView={setQuickView} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <PackageSearch size={48} aria-hidden="true" />
              <h3>New designs coming soon</h3>
              <p>
                We don’t have {activeType === 'All' ? category.name.toLowerCase() : `“${activeType}”`} online yet —
                but we can make it for you! <Link to="/contact">Contact us</Link> for a custom order.
              </p>
              {activeType !== 'All' && (
                <button type="button" className="btn btn-ghost" onClick={() => selectType('All')}>
                  Show all {category.name.toLowerCase()}
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />
    </>
  );
}
