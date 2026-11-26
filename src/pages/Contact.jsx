import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, PhoneCall, Send } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import MapEmbed from '../components/MapEmbed';
import { WhatsAppIcon } from '../components/Icons';
import { BUSINESS } from '../config/business';
import { buildWhatsAppUrl } from '../utils/helpers';

const EMPTY = { name: '', email: '', phone: '', subject: 'General enquiry', message: '' };

/**
 * Validation.
 * - Name is always required.
 * - Email and phone are optional, but checked if filled in.
 * - "Email" method needs a message; "Phone call" method doesn't.
 */
const validate = (f, method) => {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Please enter your full name.';
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Please enter a valid email address.';
  if (f.phone.trim() && !/^\+?[\d\s-]{10,15}$/.test(f.phone.trim())) e.phone = 'Please enter a valid phone number.';
  if (method === 'email' && f.message.trim().length < 10) e.message = 'Your message should be at least 10 characters.';
  return e;
};

/** Plain-text version of the message (used in email body). */
const buildMessageText = (f) =>
  [
    `Name: ${f.name.trim()}`,
    `Email: ${f.email.trim() || 'Not provided'}`,
    `Phone: ${f.phone.trim() || 'Not provided'}`,
    `Subject: ${f.subject}`,
    '',
    f.message.trim(),
  ].join('\n');

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [method, setMethod] = useState('email'); // 'email' | 'phone'
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | mailapp | calling | error

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form, method);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`c-${Object.keys(errs)[0]}`)?.focus();
      return;
    }

    // ---------- Phone call: open the phone's dialer with our number ----------
    if (method === 'phone') {
      window.location.href = `tel:${BUSINESS.phoneRaw}`;
      setStatus('calling');
      return;
    }

    // ---------- Email ----------
    const text = buildMessageText(form);

    // No inbox configured yet → open the visitor's email app as a fallback
    if (!BUSINESS.formRecipientEmail) {
      window.location.href = `mailto:${BUSINESS.email}?subject=${encodeURIComponent(
        `Website enquiry: ${form.subject}`
      )}&body=${encodeURIComponent(text)}`;
      setStatus('mailapp');
      setForm(EMPTY);
      return;
    }

    // Inbox configured → deliver directly via FormSubmit.co
    setStatus('sending');
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(BUSINESS.formRecipientEmail)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `Website enquiry: ${form.subject} – ${form.name.trim()}`,
          _template: 'table',
          _captcha: 'false',
          ...(form.email.trim() ? { _replyto: form.email.trim() } : {}),
          Name: form.name.trim(),
          Email: form.email.trim() || 'Not provided',
          Phone: form.phone.trim() || 'Not provided',
          Subject: form.subject,
          Message: form.message.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || String(data.success) === 'false') throw new Error('send failed');
      setStatus('sent');
      setForm(EMPTY);
    } catch {
      setStatus('error');
    }
  };

  const reset = () => setStatus('idle');

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Contact Us' }]} />
          <p className="eyebrow">Get in touch</p>
          <h1>Contact Us</h1>
          <p>Visit our showroom, call us, or send a message — we usually reply within a few hours.</p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-grid">
          <div>
            <div className="contact-list">
              <a className="contact-item" href={`tel:${BUSINESS.phoneRaw}`}>
                <span className="contact-icon"><Phone size={20} aria-hidden="true" /></span>
                <span><small>Phone</small><strong>{BUSINESS.phoneDisplay}</strong></span>
              </a>
              <a className="contact-item" href={`mailto:${BUSINESS.email}`}>
                <span className="contact-icon"><Mail size={20} aria-hidden="true" /></span>
                <span><small>Email</small><strong>{BUSINESS.email}</strong></span>
              </a>
              <a className="contact-item" href={buildWhatsAppUrl(BUSINESS.messages.floating)} target="_blank" rel="noopener noreferrer">
                <span className="contact-icon"><WhatsAppIcon size={20} /></span>
                <span><small>WhatsApp</small><strong>{BUSINESS.whatsappDisplay}</strong></span>
              </a>
              <a className="contact-item" href={BUSINESS.mapLinkUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${BUSINESS.address} in Google Maps`}>
                <span className="contact-icon"><MapPin size={20} aria-hidden="true" /></span>
                <span><small>Address · Open in Maps</small><strong>{BUSINESS.address}</strong></span>
              </a>
            </div>
            <div style={{ marginTop: '1.25rem' }}>
              <MapEmbed />
            </div>
          </div>

          <div className="form-card">
            {status === 'sent' || status === 'mailapp' || status === 'calling' ? (
              <div className="success-box" role="status">
                <CheckCircle2 size={48} aria-hidden="true" />
                {status === 'sent' && (
                  <>
                    <h2>Message sent!</h2>
                    <p className="muted">Thank you — our team has received your message and will get back to you shortly.</p>
                  </>
                )}
                {status === 'mailapp' && (
                  <>
                    <h2>Almost done!</h2>
                    <p className="muted">
                      Your email app has opened with your message ready. Press <strong>Send</strong> there to deliver it to us.
                    </p>
                  </>
                )}
                {status === 'calling' && (
                  <>
                    <h2>Opening your phone app…</h2>
                    <p className="muted">
                      If the call didn’t start, dial us at{' '}
                      <a href={`tel:${BUSINESS.phoneRaw}`}>{BUSINESS.phoneDisplay}</a>.
                    </p>
                  </>
                )}
                <button type="button" className="btn btn-ghost" onClick={reset}>
                  Back to the form
                </button>
              </div>
            ) : (
              <form className="form" onSubmit={handleSubmit} noValidate>
                <h2 style={{ fontSize: 'var(--fs-xl)', margin: 0 }}>Send us a message</h2>

                {/* How should we be contacted? */}
                <fieldset className="method-choice">
                  <legend>How would you like to reach us?</legend>
                  <label className={`option ${method === 'email' ? 'selected' : ''}`}>
                    <span className="option-label">
                      <input type="radio" name="method" checked={method === 'email'} onChange={() => setMethod('email')} />
                      <Mail size={18} aria-hidden="true" /> Email
                    </span>
                  </label>
                  <label className={`option ${method === 'phone' ? 'selected' : ''}`}>
                    <span className="option-label">
                      <input type="radio" name="method" checked={method === 'phone'} onChange={() => setMethod('phone')} />
                      <PhoneCall size={18} aria-hidden="true" /> Phone call
                    </span>
                  </label>
                </fieldset>

                <div className="field">
                  <label htmlFor="c-name">Full name *</label>
                  <input id="c-name" value={form.name} onChange={update('name')} autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'c-name-err' : undefined} />
                  {errors.name && <span id="c-name-err" className="field-error">{errors.name}</span>}
                </div>

                <div className="form-row">
                  <div className="field">
                    <label htmlFor="c-email">Email (optional)</label>
                    <input id="c-email" type="email" value={form.email} onChange={update('email')} autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? 'c-email-err' : undefined} />
                    {errors.email && <span id="c-email-err" className="field-error">{errors.email}</span>}
                  </div>
                  <div className="field">
                    <label htmlFor="c-phone">Phone (optional)</label>
                    <input id="c-phone" type="tel" value={form.phone} onChange={update('phone')} autoComplete="tel" placeholder="03XX XXXXXXX" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'c-phone-err' : undefined} />
                    {errors.phone && <span id="c-phone-err" className="field-error">{errors.phone}</span>}
                  </div>
                </div>

                {method === 'email' ? (
                  <>
                    <div className="field">
                      <label htmlFor="c-subject">Subject</label>
                      <select id="c-subject" value={form.subject} onChange={update('subject')}>
                        <option>General enquiry</option>
                        <option>Product pricing</option>
                        <option>Custom order</option>
                        <option>Delivery & fitting</option>
                        <option>After-sales support</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="c-message">Message *</label>
                      <textarea id="c-message" value={form.message} onChange={update('message')} aria-invalid={!!errors.message} aria-describedby={errors.message ? 'c-message-err' : undefined} />
                      {errors.message && <span id="c-message-err" className="field-error">{errors.message}</span>}
                    </div>
                  </>
                ) : (
                  <p className="notice" style={{ margin: 0 }}>
                    Pressing the button will open your phone app to call us at <strong>{BUSINESS.phoneDisplay}</strong>.
                    {' '}{BUSINESS.workingHours}.
                  </p>
                )}

                {status === 'error' && (
                  <p className="field-error" role="alert" style={{ margin: 0 }}>
                    Sorry, your message couldn’t be sent. Please try again, or call / WhatsApp us at {BUSINESS.phoneDisplay}.
                  </p>
                )}

                <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={status === 'sending'}>
                  {method === 'phone' ? (
                    <><PhoneCall size={18} aria-hidden="true" /> Call Us Now</>
                  ) : status === 'sending' ? (
                    'Sending…'
                  ) : (
                    <><Send size={18} aria-hidden="true" /> Send Message</>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
