# glitchX studio – Furniture Store Website (Demo)

| | |
|---|---|
| **Real website (live)** | [fm-furniture-house.com](https://fm-furniture-house.com) |
| **This demo (live)** | [glitchx-studio.netlify.app](https://glitchx-studio.netlify.app) |
| **Tech** | React 19 · Vite 7 · React Router 7 · Supabase (PostgreSQL + Auth + Storage) |

This repository is a **demo copy** of a real e-commerce website I built for my family's furniture business in Lahore.
Products, prices, phone numbers and emails here are placeholders. The real business runs on the link above.

---

## Screenshots

_Taken from the real live website, [fm-furniture-house.com](https://fm-furniture-house.com) (Fazal Mahmood Furniture House). The code in this repo is the same site with demo branding and placeholder data._

| Home (desktop) | Category page |
|---|---|
| ![Home page](docs/screenshots/home.png) | ![Sofas category](docs/screenshots/category.png) |

| Product page with live price calculator | Contact page |
|---|---|
| ![Product page](docs/screenshots/product.png) | ![Contact page](docs/screenshots/contact.png) |

| Phone – home | Phone – product | Admin login |
|---|---|---|
| ![Home on phone](docs/screenshots/mobile-home.png) | ![Product on phone](docs/screenshots/mobile-product.png) | ![Admin login](docs/screenshots/admin.png) |

---

## Features

**For customers**
- Product catalogue across 5 categories (beds, sofas, chairs, tables, dining tables), each with sub-type filters.
- Product pages with photo gallery, full-screen viewer, colour choice and a **live price calculator** (bed add-ons, sofa seaters, 4/6-seater dining sets).
- Instant search, Quick View pop-ups, light/dark theme.
- Orders and enquiries go straight to **WhatsApp** with the chosen options pre-filled; contact form and call-back requests.
- Fully responsive: phones, tablets, laptops and large screens.

**For the shop owner (Admin panel at `/admin`)**
- Secure login with a password **plus a one-time code (two-factor authentication)**, and the login expires 10 minutes after signing in (checked by the database too, so a stolen login stops working).
- Add, edit and delete products and categories, and upload product photos.
- Change prices and site settings without touching code.
- **Backup**: download all data as a file, and restore it later.

**Security & performance**
- Database protected with Supabase **Row Level Security**: visitors can only read, only the signed-in owner can change data.
- **Content Security Policy** headers (`public/_headers`, `vercel.json`) to block injected scripts.
- Admin panel code is loaded only when `/admin` is opened, so shoppers download less.
- Images fall back to a placeholder if they fail to load; the site still works from local data if the database is unreachable.

---

## How it works

```
 Customer's browser ──► React app (Vite build, hosted on Netlify)
                          │
                          ├── reads products/categories ──► Supabase database (read-only for public)
                          ├── "Order on WhatsApp" ────────► WhatsApp with order details pre-filled
                          └── /admin (owner only) ─────────► Supabase Auth (password + 2FA)
                                                            └─► edit products, photos (Storage), settings
```

The database tables and security rules are in the [`supabase/`](supabase) folder (`schema.sql` first, then the numbered files in order).

> **About the admin panel in this demo:** the login needs its own Supabase project. Graders can see the admin screens in the screenshots above;
> to try it for real, create a free Supabase project, run the SQL files in `supabase/`, and copy `.env.example` to `.env.local` and fill in the project URL and anon key
> (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). The public shop works without any of this.

---

## User flow

**Customer (shop)**

```
Home ─► pick a category (e.g. Sofas) ─► filter by type (e.g. Sofa come Bed)
                                              │      (or use instant search from any page)
          ┌───────────────────────────────────┘
          ▼
   open a product ─► choose colour, add-ons / seaters ─► total price updates live
          │
          ▼
   "Enquire on WhatsApp" ─► WhatsApp opens with product, options and price already written
                            (or: send a message / request a call back from the Contact page)
```

**Owner (admin panel)**

```
/admin ─► enter password ─► enter 6-digit code from authenticator app ─► dashboard
                                                                            │
          ┌─────────────────────────────────────────────────────────────────┘
          ▼
   add / edit a product, upload photos ─► change shows on the website straight away

   10 minutes after logging in, the owner is logged out automatically
   (the database also rejects changes after 10 minutes, even with a stolen login).
```

---

## Challenges I solved

1. **Prices that depend on choices.** A bed's price changes with add-ons, a sofa's with how many seaters, a dining table with 4 or 6 chairs. I designed rules so the total updates live and the WhatsApp message lists exactly what was picked.
2. **Phone layout bugs.** Product pages overflowed sideways on small phones; I tested on phone sizes and fixed the layout so nothing spills off-screen.
3. **Keeping the admin safe.** A shop website is a target, so the admin needs two-factor login, auto-logout, database rules that block everyone except the owner, and a strict Content Security Policy.
4. **Not losing the business's data.** I added a backup download and restore, so products and prices can be recovered if something goes wrong.
5. **Easy for a non-technical owner.** All contact details live in one file, and products can be managed from the admin panel instead of editing code.

---

## My role and how it was built

- **Me:** I gathered the requirements from the business, decided the features, pages and design, tested every screen on desktop and phone, found bugs and asked for fixes, set up Supabase and hosting, and made this demo version for sharing.
- **AI assistance:** the code was written with an AI coding assistant (Claude Code) working under my direction. I reviewed and tested every change before accepting it.

---

## What I'd add next

- Online payment (e.g. card / JazzCash / Easypaisa) instead of WhatsApp-only orders.
- Customer accounts with order history and order tracking.
- Automated tests for the price calculator and admin flows.
- Urdu language option.

---

# Running the project

## 1. Install dependencies

You need [Node.js](https://nodejs.org) 20 or newer installed. Then open this folder in VS Code and run this in the terminal:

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
furniture-store-demo/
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
