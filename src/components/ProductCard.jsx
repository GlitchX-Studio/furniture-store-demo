import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import SmartImage from './SmartImage';
import { COLOR_SWATCHES } from '../data/categories';

/** Product card used on the home page, category pages and quick view. */
export default function ProductCard({ product, onQuickView }) {
  if (!product) return null;
  const colors = product.availableColors || [];

  return (
    <article className="product-card">
      <div className="product-media" style={{ '--media-bg': `url(${product.thumbnail})` }}>
        <Link to={`/product/${product.id}`} tabIndex={-1} aria-hidden="true">
          <SmartImage src={product.thumbnail} alt={product.name} />
        </Link>
        {product.featured && <span className="badge">Featured</span>}
        {onQuickView && (
          <button
            type="button"
            className="quick-view-btn"
            onClick={() => onQuickView(product)}
            aria-label={`Quick view ${product.name}`}
          >
            <Eye size={16} aria-hidden="true" /> Quick View
          </button>
        )}
      </div>

      <div className="product-body">
        <p className="product-meta">
          <span className="cap">{product.categoryName}</span> · {product.subtype}
        </p>
        <h3 className="product-name">
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </h3>

        <div className="swatch-row" aria-label={`Available colours: ${colors.join(', ')}`}>
          {colors.map((c) => (
            <span key={c} className="swatch-dot" style={{ background: COLOR_SWATCHES[c] || '#ccc' }} title={c} />
          ))}
        </div>

        {/* Prices are shown only on the product page */}
        <div className="product-footer">
          <Link to={`/product/${product.id}`} className="btn btn-primary btn-sm btn-block">
            View Details & Price
          </Link>
        </div>
      </div>
    </article>
  );
}
