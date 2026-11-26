import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SmartImage from './SmartImage';

/** Large visual card linking to a category page. */
export default function CategoryCard({ category, count = 0 }) {
  if (!category) return null;
  return (
    <article className="category-card">
      <Link to={`/category/${category.slug}`} className="category-card-link" aria-label={`View ${category.name} collection`}>
        <div className="category-media">
          <SmartImage src={category.image} alt={`${category.name} collection`} />
        </div>
        <div className="category-body">
          <span className="category-count">
            {count > 0 ? `${count} ${count === 1 ? 'design' : 'designs'}` : 'Coming soon'}
          </span>
          <h3>{category.name}</h3>
          <p>{category.description}</p>
          <span className="btn btn-light btn-sm">
            View Collection <ArrowRight size={16} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  );
}
