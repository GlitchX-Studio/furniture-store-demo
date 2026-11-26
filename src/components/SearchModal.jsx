import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SearchX } from 'lucide-react';
import Modal from './Modal';
import SmartImage from './SmartImage';
import { searchProducts } from '../utils/helpers';

const SUGGESTIONS = ['storage bed', 'sectional', 'dining', 'accent chair', 'coffee table', 'diwan'];

/** Instant product search across all categories. */
export default function SearchModal({ open, onClose }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const results = useMemo(() => searchProducts(query), [query]);

  // reset the search box every time the modal opens
  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const goTo = (id) => {
    onClose();
    navigate(`/product/${id}`);
  };

  return (
    <Modal open={open} onClose={onClose} title="Search Furniture" size="lg" labelledBy="search-title">
      <div className="search-box">
        <Search size={20} aria-hidden="true" />
        <input
          data-autofocus
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search beds, sofas, chairs, tables…"
          aria-label="Search products"
          autoComplete="off"
        />
      </div>

      {!query.trim() && (
        <div className="search-suggest">
          <p className="muted">Popular searches:</p>
          <div className="chip-row">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" className="chip" onClick={() => setQuery(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {query.trim() && (
        <p className="muted search-count" aria-live="polite">
          {results.length} {results.length === 1 ? 'result' : 'results'} for “{query.trim()}”
        </p>
      )}

      {query.trim() && results.length === 0 && (
        <div className="empty-state">
          <SearchX size={44} aria-hidden="true" />
          <h3>No furniture found</h3>
          <p className="muted">Try another word like “bed”, “sofa” or “table” — or message us on WhatsApp for custom orders.</p>
        </div>
      )}

      {results.length > 0 && (
        <ul className="search-results">
          {results.map((p) => (
            <li key={p.id}>
              <button type="button" className="search-result" onClick={() => goTo(p.id)}>
                <SmartImage src={p.thumbnail} alt={p.name} />
                <span className="sr-info">
                  <strong>{p.name}</strong>
                  <small>
                    {p.categoryName} · {p.subtype}
                  </small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
