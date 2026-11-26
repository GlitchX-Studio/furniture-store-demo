import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import Modal from './Modal';
import { buildWhatsAppUrl } from '../utils/helpers';

/**
 * "Request a Call Back" modal.
 * Validates the form, then opens WhatsApp with the visitor's details
 * so the request reaches the business instantly.
 */
export default function ContactModal({ open, onClose }) {
  const [form, setForm] = useState({ name: '', phone: '', interest: 'Beds' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleClose = () => {
    setSent(false);
    setErrors({});
    onClose();
  };

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = 'Please enter your name.';
    if (!/^\+?[\d\s-]{10,15}$/.test(form.phone.trim())) errs.phone = 'Please enter a valid phone number.';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const msg = `Hello, please call me back.\nName: ${form.name.trim()}\nPhone: ${form.phone.trim()}\nInterested in: ${form.interest}`;
    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
    setSent(true);
    setForm({ name: '', phone: '', interest: 'Beds' });
  };

  return (
    <Modal open={open} onClose={handleClose} title="Request a Call Back" labelledBy="callback-title">
      {sent ? (
        <div className="success-box" role="status">
          <CheckCircle2 size={40} aria-hidden="true" />
          <h3>Thank you!</h3>
          <p>Your request is ready in WhatsApp. Our team will call you back shortly.</p>
          <button type="button" className="btn btn-primary" onClick={handleClose}>
            Close
          </button>
        </div>
      ) : (
        <form className="form" onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="cb-name">Your name</label>
            <input id="cb-name" value={form.name} onChange={update('name')} aria-invalid={!!errors.name} aria-describedby="cb-name-err" />
            {errors.name && <span id="cb-name-err" className="field-error">{errors.name}</span>}
          </div>
          <div className="field">
            <label htmlFor="cb-phone">Phone number</label>
            <input id="cb-phone" type="tel" placeholder="03XX XXXXXXX" value={form.phone} onChange={update('phone')} aria-invalid={!!errors.phone} aria-describedby="cb-phone-err" />
            {errors.phone && <span id="cb-phone-err" className="field-error">{errors.phone}</span>}
          </div>
          <div className="field">
            <label htmlFor="cb-interest">Interested in</label>
            <select id="cb-interest" value={form.interest} onChange={update('interest')}>
              <option>Beds</option>
              <option>Sofas</option>
              <option>Chairs</option>
              <option>Tables</option>
              <option>Custom order</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary btn-block">
            Send Request
          </button>
        </form>
      )}
    </Modal>
  );
}
