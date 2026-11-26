import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, Search, X } from 'lucide-react';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import SearchModal from './SearchModal';
import { CATEGORIES } from '../data/categories';

/**
 * Responsive navbar
 * - Desktop: links + Categories mega-menu dropdown
 * - Mobile: hamburger slide-down panel that closes after navigation
 * - Becomes "solid" with a shadow once the page is scrolled
 */
export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileCatsOpen, setMobileCatsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const dropdownRef = useRef(null);

  // Close menus whenever the route changes
  useEffect(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
    setMobileCatsOpen(false);
  }, [location.pathname]);

  // Sticky style after scrolling
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    if (!dropdownOpen && !menuOpen) return undefined;
    const onClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [dropdownOpen, menuOpen]);

  // Lock body scroll while the mobile menu is open
  useEffect(() => {
    document.body.classList.toggle('no-scroll-mobile', menuOpen);
    return () => document.body.classList.remove('no-scroll-mobile');
  }, [menuOpen]);

  const categoriesActive = location.pathname.startsWith('/category');

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <nav className="navbar container" aria-label="Main navigation">
        <Logo />

        {/* ---------- Desktop links ---------- */}
        <ul className="nav-links">
          <li>
            <NavLink to="/" end className="nav-link">
              Home
            </NavLink>
          </li>
          <li
            className="nav-dropdown"
            ref={dropdownRef}
            onMouseEnter={() => setDropdownOpen(true)}
            onMouseLeave={() => setDropdownOpen(false)}
          >
            <button
              type="button"
              className={`nav-link nav-dropdown-btn ${categoriesActive ? 'active' : ''}`}
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
              aria-controls="categories-menu"
              onClick={() => setDropdownOpen((o) => !o)}
            >
              Categories <ChevronDown size={16} aria-hidden="true" className={dropdownOpen ? 'rot' : ''} />
            </button>
            <div id="categories-menu" className={`mega-menu ${dropdownOpen ? 'open' : ''}`}>
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/category/${cat.slug}`}
                  className="mega-item"
                  onClick={() => setDropdownOpen(false)}
                  tabIndex={dropdownOpen ? 0 : -1}
                >
                  <img src={cat.image.replace('w=1000', 'w=200')} alt="" loading="lazy" />
                  <span>
                    <strong>{cat.name}</strong>
                    <small>{cat.subtypes.slice(0, 3).join(' · ')}</small>
                  </span>
                </Link>
              ))}
            </div>
          </li>
          <li>
            <NavLink to="/about" className="nav-link">
              About Us
            </NavLink>
          </li>
          <li>
            <NavLink to="/helpline" className="nav-link">
              Helpline
            </NavLink>
          </li>
          <li>
            <NavLink to="/contact" className="nav-link">
              Contact Us
            </NavLink>
          </li>
        </ul>

        {/* ---------- Action buttons ---------- */}
        <div className="nav-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setSearchOpen(true)}
            aria-label="Search products"
            title="Search"
          >
            <Search size={20} aria-hidden="true" />
          </button>
          <ThemeToggle />
          <button
            type="button"
            className="icon-btn hamburger"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {/* ---------- Mobile menu ---------- */}
      <div id="mobile-menu" className={`mobile-menu ${menuOpen ? 'open' : ''}`} hidden={!menuOpen}>
        <ul className="container">
          <li>
            <NavLink to="/" end className="mobile-link">
              Home
            </NavLink>
          </li>
          <li>
            <button
              type="button"
              className="mobile-link mobile-cat-btn"
              aria-expanded={mobileCatsOpen}
              onClick={() => setMobileCatsOpen((o) => !o)}
            >
              Categories <ChevronDown size={18} aria-hidden="true" className={mobileCatsOpen ? 'rot' : ''} />
            </button>
            {mobileCatsOpen && (
              <ul className="mobile-sub">
                {CATEGORIES.map((cat) => (
                  <li key={cat.slug}>
                    <NavLink to={`/category/${cat.slug}`} className="mobile-link sub">
                      {cat.name}
                    </NavLink>
                  </li>
                ))}
              </ul>
            )}
          </li>
          <li>
            <NavLink to="/about" className="mobile-link">
              About Us
            </NavLink>
          </li>
          <li>
            <NavLink to="/helpline" className="mobile-link">
              Helpline
            </NavLink>
          </li>
          <li>
            <NavLink to="/contact" className="mobile-link">
              Contact Us
            </NavLink>
          </li>
        </ul>
      </div>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
