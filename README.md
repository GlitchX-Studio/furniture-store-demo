# glitchX studio – Website (Demo)

**Live website:** [fm-furniture-house.com](https://fm-furniture-house.com)

This repository is a **demo copy** of a real furniture shop website I built for my family's business. Products, prices and contact details here are placeholders; the real site is at the link above.

## About the project

- **Shop front:** product catalogue, product pages, instant search, live price calculator, light/dark theme, and enquiries/orders via WhatsApp.
- **Admin panel (`/admin`):** Supabase handles the database and login (with two-factor sign-in), plus product photo uploads and backup/restore.
- **Tech:** React, Vite, React Router, Supabase.

## How it was built

I planned the features and design, tested every screen, and reported bugs. The code was written with an AI coding assistant (Claude Code) under my direction.

---

A fully responsive e-commerce showcase website for **glitchX studio**, Lahore.
Built with **React + Vite** and **React Router**, with a light/dark theme, live price calculator, instant search and WhatsApp enquiries.

---

## 1. Install dependencies

You need [Node.js](https://nodejs.org) 20 or newer installed. Then open this `VS` folder in VS Code and run this in the terminal:

```bash
npm install
```

## 2. Start the development server

```bash
npm run dev
```

Open **http://localhost:5173** in your browser. Any change to the code reloads the page automatically.

## 3. Build for production

```bash
npm run build
```

The ready-to-upload website is created in the `dist/` folder.

## 4. Preview the production build

```bash
npm run preview
```

> **Hosting note:** this is a single-page app. On Netlify, Vercel or similar hosts, set all routes to serve `index.html`
> (Netlify: add a `_redirects` file to `public/` containing `/* /index.html 200`; Vercel does this automatically for Vite projects).

---

## 5. Project structure

```
VS/
├── index.html                 Page shell, fonts, theme pre-loader script
├── package.json               Dependencies and npm scripts
├── vite.config.js
├── public/
│   └── favicon.svg            Browser-tab icon
└── src/
    ├── main.jsx               App entry – router + global CSS
    ├── App.jsx                Layout and all routes
    ├── config/
    │   └── business.js        ★ Phone, email, address, WhatsApp, hours, map, social links
    ├── data/
    │   ├── products.json      ★ All products
    │   └── categories.js      Category names, descriptions, images, subtypes, colour swatches
    ├── utils/
    │   └── helpers.js         Prices, add-on rules, search, WhatsApp link builders
    ├── components/
    │   ├── Navbar.jsx         Responsive navbar + Categories mega-menu + mobile menu
    │   ├── Logo.jsx           Custom sofa logo mark + wordmark
    │   ├── Hero.jsx           Home page hero
    │   ├── CategoryCard.jsx   Large category tiles
    │   ├── ProductCard.jsx    Product tiles (colours, price, Quick View)
    │   ├── QuickViewModal.jsx
    │   ├── SearchModal.jsx    Instant search (Esc to close)
    │   ├── ContactModal.jsx   "Request a Call Back" form
    │   ├── Modal.jsx          Accessible modal base (focus trap, Esc, scroll lock)
    │   ├── TrustSection.jsx   "Why choose us" highlights
    │   ├── Breadcrumbs.jsx
    │   ├── MapEmbed.jsx       Responsive Google Map
    │   ├── SmartImage.jsx     Image with automatic fallback placeholder
    │   ├── Icons.jsx          WhatsApp & social icons
    │   ├── ThemeToggle.jsx    Light / dark switch
    │   ├── WhatsAppFloat.jsx  Floating WhatsApp bubble
    │   ├── ScrollToTop.jsx    Scroll reset + back-to-top button
    │   └── Footer.jsx
    ├── pages/
    │   ├── Home.jsx
    │   ├── CategoryPage.jsx   /category/:slug  (beds, sofas, chairs, tables, dining-tables)
    │   ├── ProductDetail.jsx  /product/:productId  (gallery, colours, add-ons, live total)
    │   ├── About.jsx
    │   ├── Contact.jsx
    │   ├── Helpline.jsx
    │   └── NotFound.jsx
    ├── styles/
    │   ├── variables.css      ★ Theme colours (light + dark), fonts, spacing
    │   ├── global.css         All component and page styles (mobile-first)
    │   └── responsive.css     Breakpoints for tablets, laptops, desktops and TVs
    └── assets/
        └── placeholder.svg    Shown when a product image fails to load
```

---

## 6. How to update products

All products live in **`src/data/products.json`**. Copy an existing product and change its values:

```json
{
  "id": "my-new-bed",                  // unique, used in the URL: /product/my-new-bed
  "name": "My New Bed",
  "category": "beds",                  // beds | sofas | chairs | tables | dining-tables
  "subtype": "Storage Bed",            // must match a subtype in src/data/categories.js
  "description": "Short description…",
  "basePrice": 100000,                 // in PKR, numbers only
  "thumbnail": "https://…/image.jpg",  // used on cards
  "images": ["https://…/1.jpg", "https://…/2.jpg"],
  "availableColors": ["Red", "Black", "Yellow", "White", "Cream White"],
  "colorImages": { "Red": "https://…/red-version.jpg" },  // optional
  "materials": ["Solid Sheesham (Tali) wood"],
  "featured": true,                    // true = shown on the home page
  "tags": ["king size", "modern"]      // extra search words
}
```

- **Your own photos:** put them in `public/images/` and use paths like `"/images/my-bed.jpg"`.
- If an image is missing or broken, a branded placeholder is shown automatically.
- **Pricing rules** (bed add-ons, sofa seaters, dining 4/6-seater prices) are in `src/utils/helpers.js`
  (`BED_ADDONS`, `SOFA_SEATERS`, `DINING_VARIANTS`).
- Category text, images and subtypes are in `src/data/categories.js`.

## 7. How the light / dark theme works

- All colours are CSS variables in **`src/styles/variables.css`**. One set is for `[data-theme='light']` and one for `[data-theme='dark']`.
- The sun/moon button (`ThemeToggle.jsx`) switches `<html data-theme="…">` and saves the choice in `localStorage` (`fmfh-theme`).
- The site always opens in **light mode** by default. Dark mode is used only after a visitor picks it with the toggle. A small script in `index.html` applies the theme before the page draws, so there is no flash of the wrong colours.
- To change a colour, edit the variable value (for example `--color-primary`) in `variables.css`.

## 8. How to update phone, email, address and WhatsApp

Open **`src/config/business.js`**. Every page reads from this single file:

| Setting          | What it controls                                     |
| ---------------- | ---------------------------------------------------- |
| `phoneDisplay`   | Phone number shown on the site                       |
| `phoneRaw`       | Number used for `tel:` call links (no spaces)        |
| `whatsappNumber` | WhatsApp number for `wa.me` links (digits only, e.g. `923000000000`) |
| `email`          | Email shown and used for `mailto:` links             |
| `formRecipientEmail` | Inbox that receives "Send us a message" forms (via FormSubmit.co). Activate it once from the first email it sends. Empty = form opens the visitor's email app instead |
| `address`        | Showroom address                                     |
| `workingHours`   | Helpline hours                                       |
| `mapEmbedUrl`    | Google Maps embed link (Google Maps → Share → Embed a map → copy the `src`) |
| `messages`       | Pre-filled WhatsApp messages                         |
| `social`         | Facebook / Instagram / YouTube / TikTok links (replace `#`) |

Save the file and the whole website updates.
