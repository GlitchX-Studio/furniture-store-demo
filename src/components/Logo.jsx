import { Link } from 'react-router-dom';

import logoImg from '../assets/logo.jpg';

/**
 * Brand logo mark (GX monogram with armchair).
 * To change the logo, replace src/assets/logo.jpg (and public/logo.jpg for the browser tab icon).
 */
export function LogoMark({ size = 48 }) {
  return (
    <span className="logo-mark" style={{ width: size, height: size }} aria-hidden="true">
      {/* scaled up slightly to trim the white margin around the gold circle */}
      <img src={logoImg} alt="" width={size} height={size} />
    </span>
  );
}

/** Full brand logo: icon + two-line wordmark. */
export default function Logo({ onClick }) {
  return (
    <Link to="/" className="logo" onClick={onClick} aria-label="glitchX studio – Home">
      <LogoMark />
      <span className="logo-text">
        <span className="logo-title">GLITCHX</span>
        <span className="logo-sub">STUDIO</span>
      </span>
    </Link>
  );
}
