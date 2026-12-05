# ABI Holidays – Detailed Project Plan

| | |
|---|---|
| **Project** | ABI Holidays – international travel website |
| **Domain** | `abiholidays.in` (public) · `abiholidays.in/admin` (admin panel) |
| **Stack** | PostgreSQL · Express · React · Node (PERN) + TypeScript + Prisma + Material UI |
| **Booking model** | Enquiry only (no online payment) |
| **Design reference** | https://www.flyskytourism.com/ (same layout and options, plus a Vehicles section) |
| **Status** | Phase 0 ✅ · 1 ✅ · 2 ✅ · 3 ✅ · 4 ✅ · 5 ✅ · 6 ✅ (2026-12-05) · Phase 7 (Hostinger) waits for the user |
| **Base currency** | INR (all prices entered in INR) |
| **Images** | Cloudinary |
| **Hosting** | Hostinger (deployment later) |
| **Decision log** | `../PROJECT_NOTES.md` |

> **Working rule:** each phase starts only after the previous phase is reviewed and confirmed by the user.
> All open points are confirmed (see section 8).

---

## 1. Scope summary

### In scope (v1)
1. **Packages** – multi-day tours with day-wise itinerary and sharing prices (same as the reference)
2. **Tours** – day tours / activities, enquiry based (same as the reference)
3. **Vehicles** – the client's own vehicles (new section, not on the reference)
4. **About** – company overview, founder message, mission & vision
5. **Why choose us** – feature blocks
6. **Booking** – enquiry form (stored in the DB, visible in admin)
7. **Contact** – phones, email, WhatsApp, address (all editable by admin)
8. **Currency** – global currency selector + Google-style converter (admin enable/disable)
9. **Admin panel** – every part of the website is controlled from `/admin`

### Out of scope (v1)
| Item | Status |
|---|---|
| Review system | Skipped |
| API section (flight/hotel supplier APIs) | On hold – do not implement |
| Online payments | Not needed (enquiry only) |
| Customer login / accounts | Not needed |

---

## 2. Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite 8 + TypeScript 6 |
| UI | Material UI 9 (MUI) + MUI Icons + Montserrat font |
| Routing | React Router |
| Server state / API | Axios + TanStack React Query |
| Forms | React Hook Form + Zod |
| Rich text (admin) | Simple rich-text editor for long content (e.g. TipTap / React Quill) |
| Backend | Node.js 24 + Express 5 + TypeScript 6 |
| ORM / DB | Prisma 7 (pg adapter) + PostgreSQL 19 |
| Auth | JWT in an httpOnly cookie + bcrypt |
| Validation | Zod (shared rules on client and server) |
| File upload | Multer (memory) → **Cloudinary** (auto resize, WebP/auto format, CDN) |
| Exchange rates | Free live exchange-rate API, cached on the server |
| Security | Helmet, CORS, rate limiting |
| Tooling | ESLint, Prettier, Git, concurrently |

### Brand theme (from the logo)
| Token | Color | Use |
|---|---|---|
| Primary (navy) | `#1E3A5F` | headings, header, buttons |
| Secondary (teal) | `#1F7A8C` | links, accents, highlights |
| Accent (gold) | `#C9A55C` | prices, badges, CTA highlights |
| Background | `#F5F3EE` | page background |
| Logo | `docs/assets/abi-holidays-logo.jpg` | header, footer, admin, favicon |

### UI design direction
- **Visual style** from the user's designs in `docs/assets/` (Freepik "Flat design travel" set, main: the "Explore Dream Destination" landing page), **recolored with the logo colors**. Only the style is used: not their navbar, content or stock photos.
- Style elements:
  - full-width photo hero with a dark navy overlay
  - bold geometric font (Montserrat), uppercase headings with **solid + outline** word pairs
  - decorative dot grids and ◀◀◀◀◀ arrow rows
  - square buttons with a ▶ circle icon
  - white photo cards with a "READ MORE" button
  - solid navy service cards with white line icons
  - big outlined section numbers ("01.")
  - vertical social icon bar
- Admin panel: clean dashboard in the same colors and font, without heavy decoration
- Language: **English only**
- Content: sample text and free-licensed stock photos until the client sends real content (all replaceable from admin)
- UI is built with the installed design skills (impeccable / design-taste-frontend / frontend-design)

---

## 3. Folder structure

```
abiholidays/
├── client/
│   ├── public/                    # favicon, robots.txt
│   └── src/
│       ├── assets/                # logo, static images
│       ├── theme/                 # MUI theme (brand colors, typography)
│       ├── api/                   # axios instance + API functions
│       ├── hooks/                 # React Query hooks (usePackages, useSettings…)
│       ├── context/               # CurrencyContext, AuthContext
│       ├── utils/                 # formatPrice, slugify, whatsappLink…
│       ├── types/                 # shared TS types
│       ├── components/
│       │   ├── common/            # Button, SectionTitle, Loader, ImageGallery…
│       │   ├── layout/            # Header, Footer, CurrencySelector, WhatsAppFloat
│       │   ├── home/              # Hero, SearchBar, Stats, PackagesSection…
│       │   ├── packages/          # PackageCard, Itinerary, PriceTable
│       │   ├── currency/          # CurrencyConverter widget
│       │   └── admin/             # AdminSidebar, DataTable, ImageUploader, forms
│       ├── layouts/               # PublicLayout, AdminLayout
│       ├── pages/
│       │   ├── public/            # Home, PackageDetail, NotFound
│       │   └── admin/             # Login, Dashboard, Packages, Tours, Vehicles,
│       │                          # Content, Contact, Currency, Enquiries
│       ├── routes/                # AppRoutes, ProtectedRoute
│       ├── App.tsx
│       └── main.tsx
│
├── server/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.ts
│   └── src/
│       ├── config/                # env, prisma client, mailer
│       ├── routes/                # public + admin routers
│       ├── controllers/
│       ├── services/              # business logic (packages, currency, enquiry…)
│       ├── middlewares/           # auth, validate, upload, errorHandler, rateLimit
│       ├── validators/            # Zod schemas
│       ├── jobs/                  # exchange-rate refresh
│       ├── utils/
│       ├── app.ts
│       └── server.ts
│
├── docs/
│   ├── PROJECT_PLAN.md            # this file
│   └── assets/abi-holidays-logo.jpg
├── PROJECT_NOTES.md               # rough decision notes
├── .gitignore
└── README.md
```

---

## 4. Database design (Prisma models)

### 4.1 Admin
| Model | Fields |
|---|---|
| `AdminUser` | id, name, email (unique), passwordHash, lastLoginAt, createdAt, updatedAt |

### 4.2 Packages
| Model | Fields |
|---|---|
| `Package` | id, title, slug (unique), shortDescription, overview (rich text), durationDays, durationNights, startingPrice, priceDouble, priceTriple, priceSingle, groupSize, hotelCategory (e.g. 4★), mealsInfo (e.g. "9 Breakfasts, 9 Dinners"), departureInfo (e.g. "2026 departures"), bannerImage, isFeatured (hero), isGroupDeparture, isActive, sortOrder, metaTitle, metaDescription, timestamps |
| `PackageCountry` | id, packageId, countryName, nights, sortOrder |
| `PackageDay` | id, packageId, dayNumber, title, description, sortOrder |
| `PackageListItem` | id, packageId, type (`HIGHLIGHT` / `INCLUSION` / `EXCLUSION`), text, sortOrder |
| `PackageHotel` | id, packageId, city, hotelName, category, nights |
| `PackageImage` | id, packageId, url, alt, sortOrder |

### 4.3 Tours & vehicles
| Model | Fields |
|---|---|
| `Tour` | id, title, slug, location/country, shortDescription, description, duration (e.g. "Half day"), price (optional), image, isActive, sortOrder, timestamps |
| `Vehicle` | id, name, type (Sedan / SUV / Van / Tempo Traveller / Bus / Luxury…), seats, luggage, isAC, features (list), price (optional), priceUnit (per day / per trip / per km), isActive, sortOrder, timestamps |
| `VehicleImage` | id, vehicleId, url, alt, sortOrder |

### 4.4 Enquiries
| Model | Fields |
|---|---|
| `Enquiry` | id, fullName, phone, email, serviceType (`PACKAGE` / `TOUR` / `VEHICLE` / `FLIGHT` / `HOTEL` / `GENERAL`), destination, travelFrom, travelTo, guests, requirements, packageId?, tourId?, vehicleId?, currencyShown, status (`NEW` / `CONTACTED` / `CONFIRMED` / `CLOSED`), adminNote, createdAt |

### 4.5 Website content (admin controlled)
| Model | Fields |
|---|---|
| `SiteSetting` | key (unique), value (JSON) – one row per content block |
| `WhyChooseUsItem` | id, icon, title, description, sortOrder, isActive |
| `Stat` | id, value (e.g. "12+"), label (e.g. "Years Experience"), sortOrder |
| `Destination` | id, name, isActive, sortOrder – used for search and enquiry dropdowns |

`SiteSetting` keys:
| Key | Content |
|---|---|
| `general` | site name, logo, favicon, default meta title/description |
| `hero` | heading, sub-heading, background image, featured package link, button texts |
| `about` | title, text, image, experience bullet points |
| `founder` | name, photo, designation, message |
| `missionVision` | mission text, vision text |
| `cta` | heading, text, button text |
| `contact` | phone numbers (list), email(s), WhatsApp number, **address**, Google Map embed link, working hours |
| `social` | Facebook, Instagram, YouTube, LinkedIn links |
| `footer` | about text, copyright text |
| `sections` | show/hide toggle for each homepage section |

### 4.6 Currency
| Model | Fields |
|---|---|
| `CurrencySetting` | baseCurrency (**INR**), enabledCurrencies (INR, USD, AED, EUR – admin can add/remove), defaultDisplayCurrency (INR), isSelectorEnabled, isConverterEnabled, useManualRates |
| `ExchangeRate` | currencyCode, liveRate (1 INR → currency), manualRate?, useManual (per currency), source, fetchedAt |

---

## 5. API endpoints

### Public (no login)
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/settings` | all site content + contact + currency settings |
| GET | `/api/packages` | active packages (filters: featured, groupDeparture) |
| GET | `/api/packages/:slug` | package detail |
| GET | `/api/tours` | active tours |
| GET | `/api/vehicles` | active vehicles |
| GET | `/api/destinations` | destination dropdown list |
| GET | `/api/why-choose-us` | feature blocks |
| GET | `/api/stats` | stats |
| GET | `/api/currency/rates` | current exchange rates |
| POST | `/api/enquiries` | submit an enquiry (rate limited) |

### Admin (login required)
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/admin/auth/login` | login |
| POST | `/api/admin/auth/logout` | logout |
| GET | `/api/admin/auth/me` | current admin |
| PUT | `/api/admin/auth/password` | change password |
| GET | `/api/admin/dashboard` | counts + latest enquiries |
| CRUD | `/api/admin/packages` | packages incl. countries, days, list items, hotels, images |
| CRUD | `/api/admin/tours` | tours |
| CRUD | `/api/admin/vehicles` | vehicles + images |
| CRUD | `/api/admin/destinations` | destinations |
| CRUD | `/api/admin/why-choose-us` | feature blocks |
| CRUD | `/api/admin/stats` | stats |
| GET/PUT | `/api/admin/settings/:key` | hero, about, founder, contact, social, footer, sections… |
| GET/PUT | `/api/admin/currency` | currency settings + manual rates |
| POST | `/api/admin/currency/refresh` | refresh live rates now |
| GET/PATCH/DELETE | `/api/admin/enquiries` | list, filter, update status/note, delete |
| POST | `/api/admin/upload` | image upload (returns URL) |

---

## 6. Frontend routes

### Public
| Route | Page |
|---|---|
| `/` | Homepage – all sections (anchor navigation like the reference) |
| `/#packages`, `/#tours`, `/#vehicles`, `/#about`, `/#why`, `/#booking`, `/#contact` | section anchors |
| `/packages/:slug` | package detail page |
| `*` | 404 page |

### Admin
| Route | Page |
|---|---|
| `/admin/login` | login |
| `/admin` | dashboard |
| `/admin/packages`, `/admin/packages/new`, `/admin/packages/:id` | packages |
| `/admin/tours` | tours |
| `/admin/vehicles` | vehicles |
| `/admin/enquiries` | enquiries |
| `/admin/content/hero` · `about` · `founder` · `why-choose-us` · `stats` · `mission-vision` · `cta` · `sections` | website content |
| `/admin/destinations` | destination list |
| `/admin/contact` | contact details, address, social links |
| `/admin/currency` | currency settings |
| `/admin/profile` | change password |

---

## 7. Phase-by-phase plan

---

### Phase 0 – Project setup
**Goal:** working empty client + server, connected to PostgreSQL.

Tasks
- [ ] Git init, `.gitignore`, README
- [ ] `client/` – Vite + React + TS, install MUI, React Router, Axios, React Query, React Hook Form, Zod
- [ ] MUI theme with brand colors + fonts; logo added to assets
- [ ] `server/` – Express + TS (ts-node-dev / tsx), folder structure, env config (`.env.example`)
- [ ] Prisma init, PostgreSQL connection
- [ ] ESLint + Prettier for both apps
- [ ] Vite proxy `/api` → server for local dev
- [ ] Health check endpoint `GET /api/health`

Deliverable / check
- `npm run dev` starts both apps; the health check returns OK with DB connected; a blank page shows the brand theme.

**➡ User confirmation before Phase 1**

---

### Phase 1 – Database schema & seed data
**Goal:** all tables created, with sample data.

Tasks
- [ ] Write all Prisma models from section 4
- [ ] Run the first migration
- [ ] Seed script:
  - 1 admin user (email/password from `.env`)
  - default `SiteSetting` rows (hero, about, founder, contact, etc.)
  - sample stats and why-choose-us items (like the reference)
  - sample destinations (Azerbaijan, Georgia, Armenia, Dubai, Singapore, Malaysia, Bali, Thailand)
  - 2–3 sample packages (with days, countries, prices, images), 3 tours, 3 vehicles
  - default currency settings (INR base; INR, USD, AED, EUR)
- [ ] Prisma Studio check

Deliverable / check
- DB has all tables; seed runs without errors; data is visible in Prisma Studio.

**➡ User confirmation before Phase 2**

---

### Phase 2 – Backend API
**Goal:** all public and admin APIs working and secured.

Tasks
- [ ] Core: error handler, Zod validation middleware, Helmet, CORS, request logging
- [ ] Admin auth: login, logout, me, change password (JWT httpOnly cookie, bcrypt)
- [ ] Auth middleware protecting `/api/admin/*`
- [ ] Public APIs (section 5)
- [ ] Admin CRUD APIs: packages (with nested countries, days, list items, hotels, images), tours, vehicles, destinations, why-choose-us, stats, settings
- [ ] Image upload to **Cloudinary**: Multer memory storage → Cloudinary (folders: packages, tours, vehicles, content); store `url` + `publicId`; type/size limits; delete from Cloudinary when an image is removed
- [ ] Enquiry: save to DB only → shown on the admin **Enquiries** page (no email for now)
- [ ] Currency service:
  - fetch live rates (base INR) from a free exchange-rate API
  - store them in `ExchangeRate`; refresh every 12 hours (scheduled job) + manual refresh button in admin
  - admin control: per-currency manual rate override, choose live or manual
  - fallback to the last saved rates if the API fails
- [ ] Rate limiting on login and enquiry endpoints
- [ ] Test all endpoints (Postman/Thunder collection or API tests)

Deliverable / check
- Every endpoint works and is tested; admin endpoints reject requests without login.

**➡ User confirmation before Phase 3**

---

### Phase 3 – Admin panel (`/admin`)
**Goal:** the admin can control every part of the website.

Tasks
- [ ] Admin layout: sidebar menu, top bar (admin name, logout), responsive
- [ ] Login page + protected routes + session check
- [ ] **Dashboard:** total packages / tours / vehicles, new enquiries count, latest 5 enquiries
- [ ] **Packages:**
  - list with search, active toggle, featured toggle, sort order
  - add/edit form in tabs: Basic info · Countries & nights · Itinerary (add/remove/reorder days) · Highlights / inclusions / exclusions · Hotels · Prices (double/triple/single, starting price) · Images (upload, reorder, delete) · SEO
- [ ] **Tours:** list + add/edit/delete + image + active toggle
- [ ] **Vehicles:** list + add/edit/delete + multiple images + active toggle
- [ ] **Website content:** Hero · Stats · About · Founder · Why choose us · Mission & vision · CTA · section show/hide
- [ ] **Destinations:** add/edit/delete (used in the search bar and enquiry form)
- [ ] **Contact settings:** phone numbers, email, WhatsApp number, **address**, map link, working hours, social links, footer text
- [ ] **Currency settings:** enable/disable the currency selector, **enable/disable the converter**, choose currencies, default display currency, rates table (live rate, manual rate, live/manual switch per currency), last updated time, refresh now
- [ ] **Enquiries (single page – main way the admin receives enquiries):** new-enquiry badge count in the sidebar, table with filters (status, service, date), detail view, status change, admin note, delete, click-to-call / WhatsApp / email
- [ ] **Profile:** change password
- [ ] Common: image uploader component, confirm dialogs, success/error toasts, form validation

Deliverable / check
- Every item and setting can be created/edited from admin and saved to the DB; images upload to Cloudinary.

**➡ User confirmation before Phase 4**

---

### Phase 4 – Public website
**Goal:** a public site that looks and works like the reference, powered by admin data.

Tasks
- [ ] **Header:** logo, nav (Packages, Tours, Vehicles, About, Why us, Booking, Contact), **Book Now** button, currency selector, currency-converter icon (opens converter popup), WhatsApp button, mobile menu, sticky on scroll – no Blog / Log In
- [ ] **Homepage sections** (in this order, each can be hidden from admin):
  1. Hero – full-width photo with dark overlay, big solid + outline heading, text, **BOOK NOW ▶**, vertical social bar, and **3 admin-selected package cards** on the right (may change later)
  2. Search bar – service, destination, travel date, guests → scrolls to the booking form pre-filled
  3. Featured group departure
  4. Stats
  5. Packages – package cards
  6. Tours – tour list
  7. **Vehicles** – vehicle cards (photo, type, seats, AC, luggage, price, Enquire/WhatsApp)
  8. About
  9. Founder message
  10. Why choose us
  11. Mission & vision
  12. CTA – "Request quote on WhatsApp"
  13. Booking desk – enquiry form with tabs (Packages / Tours / Vehicles / Flights / Hotels)
  14. Currency converter section (only if enabled by admin) – also opens from the header icon
  15. Footer – contact details, address, social links, quick links
- [ ] **Package card:** image, title, short description, duration (D/N), countries + nights, "From X pp", highlights, hotel category, meals, buttons
- [ ] **Package detail page `/packages/:slug`:** banner + gallery, overview, countries & nights, day-wise itinerary (accordion), highlights, inclusions/exclusions, hotels, price table (double/triple/single), departure info, enquiry form pre-filled with the package, WhatsApp button
- [ ] **Tour / vehicle "Enquire":** opens a popup enquiry form pre-filled with that tour/vehicle
- [ ] **Enquiry form:** name, phone/WhatsApp, email, service, destination, travel dates, guests, requirements → success message; saved in the DB
- [ ] **WhatsApp:** floating button + pre-filled messages for each package/tour/vehicle
- [ ] Loading skeletons, empty states, 404 page
- [ ] Fully responsive (mobile, tablet, desktop)
- [ ] *API section from the reference: ON HOLD – not built*

Deliverable / check
- All homepage sections show admin data; changes in admin appear on the site; enquiries appear on the admin Enquiries page.

**➡ User confirmation before Phase 5**

---

### Phase 5 – Currency feature
**Goal:** prices change with the selected currency, plus a Google-style converter.

Tasks
- [ ] `CurrencyContext`: loads rates + settings once, stores the selected currency in localStorage
- [ ] `formatPrice(amountInBase)` helper used by **every** price on the site (cards, detail page, tours, vehicles)
- [ ] Header currency selector (INR / USD / AED / EUR with symbols/flags; default INR); hidden if disabled in admin
- [ ] **Converter widget** (like Google "INR to USD"):
  - amount input
  - "from" and "to" currency dropdowns
  - **⇄ swap button**
  - live result while typing + "1 INR = X USD" line + last-updated time
- [ ] Converter shown only when **enabled in admin**
- [ ] Prices stored in INR and converted for display; rounding rules per currency (INR no decimals, others 2 decimals or rounded)

Deliverable / check
- Changing the currency updates every price instantly; the converter works both ways; admin toggles work.

**➡ User confirmation before Phase 6**

---

### Phase 6 – Polish, SEO & testing
**Goal:** production-ready quality.

Tasks
- [ ] SEO: page titles/meta from admin, Open Graph tags, `sitemap.xml`, `robots.txt`, clean slugs
- [ ] Performance: WebP images, lazy loading, code splitting (admin loaded separately), caching headers
- [ ] Accessibility: alt texts, keyboard navigation, colour contrast
- [ ] Security review: auth, validation, upload limits, rate limits, `.env` secrets
- [ ] Testing:
  - API tests for auth, packages, enquiries, currency
  - manual checklist: every admin form → public site, enquiry flow, currency switching, mobile view
- [ ] Bug fixes from the client review

Deliverable / check
- Test checklist passes; Lighthouse scores are good on mobile.

**➡ User confirmation before Phase 7**

---

### Phase 7 – Deployment
**Goal:** live on `abiholidays.in`.

Tasks
- [ ] Hosting: **Hostinger** (plan type – VPS recommended for Node + PostgreSQL – to be decided at this phase)
- [ ] Production build: client static build served by Nginx; server via PM2
- [ ] Domain DNS → server, SSL (Let's Encrypt)
- [ ] Production `.env` (DB, JWT secret, Cloudinary keys, exchange-rate API)
- [ ] Run migrations + seed the real admin account
- [ ] Daily DB backup (images are safe on Cloudinary)
- [ ] Admin handover: short guide on how to manage content

Deliverable / check
- The site is live with HTTPS, admin login works, enquiries arrive in the admin panel.

---

## 8. Confirmed decisions
| # | Topic | Default |
|---|---|---|
| 1 | Base price currency (what the admin enters) | ✅ **INR** |
| 2 | Enquiry notification | ✅ Admin panel Enquiries page only (no email/WhatsApp alert for now) |
| 3 | Admin accounts | ✅ One admin only |
| 4 | Image storage | ✅ **Cloudinary** |
| 5 | Exchange rates | ✅ Live API (12 h refresh) with full admin control: refresh now, manual override per currency, enable/disable selector & converter |
| 6 | Hosting | ✅ Hostinger – not now, at Phase 7 |

## 9. Future (after v1)
- Review / testimonial system
- API section – flight & hotel supplier integration
- Online payments
- Staff accounts with roles
- Blog / travel guides
- Enquiry notifications (email / WhatsApp Business API)
