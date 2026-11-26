/**
 * ------------------------------------------------------------------
 *  BUSINESS DETAILS – edit this ONE file to update contact info
 *  across the whole website (navbar, footer, contact, helpline,
 *  WhatsApp buttons, etc.).
 *  Demo copy: every contact detail below is fake.
 * ------------------------------------------------------------------
 */
export const BUSINESS = {
  name: 'glitchX studio',
  shortName: 'glitchX',
  tagline: 'Crafting Comfort, Guaranteeing Quality.',

  // Phone shown to visitors, and the raw version used in tel: links
  phoneDisplay: '+92 300 0000000',
  phoneRaw: '+923000000000',

  // WhatsApp number in international format WITHOUT "+" or spaces (used by wa.me)
  whatsappNumber: '923000000000',
  whatsappDisplay: '+92 300 0000000',

  email: 'demo@example.com',

  /**
   * CONTACT FORM INBOX
   * Put the email address that should RECEIVE "Send us a message" forms here,
   * e.g. 'orders@example.com'. Messages are delivered by the free FormSubmit.co
   * service. The very first message sends an activation email to this address:
   * click "Activate" in it once, and every message after that arrives automatically.
   * While this is empty, the form opens the visitor's own email app instead.
   * Setting it also needs https://formsubmit.co added to connect-src in vercel.json's CSP, or the browser blocks sending.
   */
  formRecipientEmail: '',

  address: '123 Demo Street, Lahore',
  city: 'Lahore, Punjab, Pakistan',

  workingHours: 'Monday to Saturday: 10:00 AM – 8:00 PM',

  // Google Maps embed URL (taken from the "Embed a map" option in Google Maps)
  mapEmbedUrl: 'https://www.google.com/maps?q=Lahore,Pakistan&output=embed',

  // Link that opens the shop location in Google Maps (app on phones, website on laptops)
  mapLinkUrl: 'https://www.google.com/maps/search/?api=1&query=Lahore,Pakistan',

  // Pre-filled WhatsApp messages
  messages: {
    floating:
      'Hello, I am looking for quality furniture, could you please recommend something good?',
    support:
      'Hello, I need assistance with furniture selection, pricing, delivery, or an existing inquiry.',
  },

  // Social media links – replace "#" with your real profile URLs
  social: {
    facebook: '#',
    instagram: '#',
    youtube: '#',
    tiktok: '#',
  },
};
