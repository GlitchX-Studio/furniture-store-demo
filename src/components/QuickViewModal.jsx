import { Link } from 'react-router-dom';
import Modal from './Modal';
import SmartImage from './SmartImage';
import { WhatsAppIcon } from './Icons';
import { buildWhatsAppUrl } from '../utils/helpers';

/** Small preview of a product without leaving the category page. */
export default function QuickViewModal({ product, onClose }) {
  return (
    <Modal open={!!product} onClose={onClose} title={product?.name || ''} size="lg" labelledBy="qv-title">
      {product && (
        <div className="quick-view">
          <SmartImage src={product.images[0] || product.thumbnail} alt={product.name} className="qv-img" />
          <div className="qv-info">
            <p className="product-meta">
              <span className="cap">{product.categoryName}</span> · {product.subtype}
            </p>
            <p>{product.description}</p>
            <div className="qv-actions">
              <Link to={`/product/${product.id}`} className="btn btn-primary" onClick={onClose}>
                Customise & Price
              </Link>
              <a
                className="btn btn-whatsapp"
                href={buildWhatsAppUrl(`Hi, I want to inquire about ${product.name}. Please share more details and images.`)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon size={18} /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
