import { WhatsAppIcon } from './Icons';
import { BUSINESS } from '../config/business';
import { buildWhatsAppUrl } from '../utils/helpers';

/** Fixed bottom-left WhatsApp chat bubble with a pulse animation. */
export default function WhatsAppFloat() {
  return (
    <a
      href={buildWhatsAppUrl(BUSINESS.messages.floating)}
      className="wa-float"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
    >
      <span className="wa-pulse" aria-hidden="true" />
      <WhatsAppIcon size={30} />
      <span className="wa-tooltip" role="tooltip">
        Chat with us on WhatsApp
      </span>
    </a>
  );
}
