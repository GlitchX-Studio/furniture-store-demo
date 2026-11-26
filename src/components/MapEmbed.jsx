import { BUSINESS } from '../config/business';

/**
 * Responsive Google Map.
 * The iframe keeps the exact embed URL and attributes provided by the business;
 * the wrapper makes it scale to any screen width.
 */
export default function MapEmbed() {
  return (
    <div className="map-wrap">
      <iframe
        src={BUSINESS.mapEmbedUrl}
        width="600"
        height="450"
        style={{ border: 0 }}
        allowFullScreen=""
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        title="glitchX studio location on Google Maps"
      />
    </div>
  );
}
