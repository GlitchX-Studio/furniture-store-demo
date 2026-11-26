import { Link } from 'react-router-dom';

/** Shown for any URL that doesn't match a route. */
export default function NotFound() {
  return (
    <section className="container not-found">
      <p className="big-code">404</p>
      <h1>Page not found</h1>
      <p className="muted">The page you’re looking for doesn’t exist or has been moved.</p>
      <div className="btn-row">
        <Link to="/" className="btn btn-primary">Back to Home</Link>
        <Link to="/contact" className="btn btn-ghost">Contact Us</Link>
      </div>
    </section>
  );
}
