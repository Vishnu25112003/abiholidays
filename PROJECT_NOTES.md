# ABI Holidays – Project Notes (rough)

> Running notes of confirmed decisions. The full phase-by-phase plan will be made from these once all details are collected.

> Detailed plan: `docs/PROJECT_PLAN.md` (draft, awaiting confirmation)

## Overview
- International travels website for **ABI Holidays**
- Stack: **PERN** (PostgreSQL, Express, React, Node)
- Domain: `abiholidays.in`

## Confirmed decisions
| # | Topic | Decision |
|---|-------|----------|
| 1 | Language | TypeScript (client + server) |
| 2 | DB access | Prisma ORM |
| 3 | UI library | Material UI (MUI) |
| 4 | Booking model | Enquiry only (no online payments for now) |
| 5 | Admin panel | Same React app – public site at `abiholidays.in`, admin at `abiholidays.in/admin` |
| 6 | Design / features | Based on client's reference site – **to be discussed** |

## Reference site
- https://www.flyskytourism.com/
- Client wants a site in this format.
- Reference layout: single homepage with anchor sections + separate package detail page.
  - Nav: Packages, Tours, About, Why us, Booking, API, Contact + currency selector (USD/AED/INR/EUR) + WhatsApp
  - Homepage order: Hero (featured package) → Search bar → Featured group departure → Stats → Packages → Tours → About → Founder → Why choose us → Mission/Vision → CTA → Booking form → API → Footer
  - Package card: title, short desc, duration (10D/9N), countries count, "From USD X pp", nights per country, group size, hotel category, meals, sharing prices (Double/Triple/Single), WhatsApp button
  - Tours = day/activity products, enquiry only, no price shown
  - Booking form: name, phone/WhatsApp, email, service, destination, travel dates, requirements
  - No vehicles section on the reference site (ours will add one)

## Site sections (confirmed)
1. Packages
2. Tours
3. About
4. Why choose us
5. Booking (enquiry)
6. Vehicles *(new, not on reference site)*
7. Contact
8. Currency conversion option

## Global rules (confirmed)
- **Follow the reference site** for layout, sections, and options in every part (packages, tours, about, why us, booking, contact, currency).
- **Everything admin-controlled** – every part of the site is editable from `/admin` (CMS-style):
  - Packages, tours, vehicles (add / edit / delete / images)
  - Homepage content: hero, stats, about, founder, why choose us, mission/vision, CTA texts and images
  - **Contact details**: phone numbers, email, WhatsApp, **address**, social links
  - Currency settings
  - Enquiries list (view / status)
- **Review system: skipped** for now (maybe later).

## Packages (confirmed – same as reference)
- Groups: "Featured group departures" + "Package routes"; one package can be featured in the hero
- Card: image, title, short desc, duration (D/N), countries + nights per country, "From X pp", highlights, hotel category, meals, group size, departure year
- Pricing: sharing prices – Double / Triple / Single (per person)
- Detail page: gallery, overview, day-wise itinerary, inclusions/exclusions, hotels, pricing, enquiry + WhatsApp buttons
- All fields managed by admin

→ Discuss each one by one (status below)
- [x] Packages – same as reference, admin controlled
- [x] Tours – same as reference, admin controlled
- [x] About (+ Founder, Mission/Vision) – same as reference, admin controlled
- [x] Why choose us – same as reference, admin controlled
- [x] Booking – same as reference enquiry form, enquiries stored + visible in admin
- [x] Vehicles – new category (client provides vehicles), admin controlled
- [x] Contact – admin can change phone/email/WhatsApp/address
- [x] Currency conversion – see below
- [x] API section (reference) – **ON HOLD, do not implement**

## Vehicles (confirmed)
- New section – client provides their own vehicles
- Card: photo(s), name/type, seating capacity, AC/non-AC, luggage, optional price, Enquire + WhatsApp buttons
- Admin: add / edit / delete / images / show-hide

## Currency (confirmed)
1. **Global currency selector** (header) – choosing a currency changes **every price on the whole website** automatically
2. **Converter widget** like Google's "INR to USD": amount input, from/to currency dropdowns, **swap (⇄) button**, live result
3. **Admin enable/disable** toggle for the converter (and currency settings)
- Currencies: USD, AED, INR, EUR (same as reference)
- Rates: live exchange-rate API, cached on server

## Branding
- Logo: `docs/assets/abi-holidays-logo.jpg`
- Colors (approximate, from logo, to be finalized):
  - Navy blue (main text "HOLIDAYS"): ~`#1E3A5F`
  - Teal / ocean blue (letters): ~`#1F7A8C`
  - Gold accent (airplane trail, globe): ~`#C9A55C`
  - Background: off-white ~`#F5F3EE`
- Logo motifs: airplane + globe → travel / international theme

## UI design reference (confirmed)
- User-provided designs in `docs/assets/` (Freepik "Flat design travel" set – landing page, FB cover, Insta posts/stories, YouTube thumbnail, etc.)
- Main one: `docs/assets/demo dashboard image_files/flat-design-travel-landing-page_23-2149170185_eARB.jpg`
- **Follow this UI format, but recolor with the logo colors** (templates are teal → ours navy/teal/gold)
- Design language noted:
  - Full-width photo hero with dark color overlay, big bold uppercase heading ("EXPLORE / DREAM" solid + "DESTINATION" outline text)
  - Geometric, bold sans font (Montserrat style), uppercase headings, solid word + outlined word combos
  - Decorative dot grids (⠿) and triangle arrow rows (◀◀◀◀◀)
  - Square-corner buttons with play/arrow circle icon ("BOOK NOW ▶")
  - White cards with photo top + title + text + small "READ MORE" button
  - Solid dark-color service cards with white line icons ("WE OFFER BEST SERVICES")
  - Big outlined numbers ("01.", "02.") as section decoration
  - Vertical social icon bar + vertical line in hero
  - Rounded pill search bar in header
- Template stock photos are NOT to be used (license) – use client photos / free-licensed stock

## Initial folder structure (draft)
- `client/` – React + Vite + TS + MUI (public pages + `/admin` routes)
- `server/` – Express + TS + Prisma + PostgreSQL
- Will be finalized in the plan.

## Final open points (confirmed)
1. Base currency: **INR** (admin enters all prices in INR)
2. Enquiries: received **only inside admin panel** (one Enquiries page) – no email/WhatsApp alert for now
3. Admin: **one admin only**
4. Images: **Cloudinary**
5. Exchange rates: live API + full **admin control** (manual override, refresh, enable/disable)
6. Hosting: **Hostinger** – later (Phase 7), not now

## Design / doubts round (confirmed 2026-12-05)
1. Sections + content → reference site (flyskytourism); look & feel → UI designs in `docs/assets`
2. UI images are for **visual style only** – do NOT copy their navbar or content (no Blog / Log In). Our nav: Packages, Tours, Vehicles, About, Why Us, Booking, Contact + Book Now + currency selector
3. Hero 3 cards = 3 admin-selected packages (for now – may change later)
4. Tour / vehicle "Enquire" → popup enquiry form pre-filled
5. Currency converter in **both** places: own section above footer + header icon opening it
6. Admin panel: clean dashboard, same logo colors/font, no heavy decoration
7. Language: **English only**
8. Sample content + free stock photos until client provides real content (admin replaces)
9. PostgreSQL: Claude installs it (user gives full access)
10. Cloudinary: Claude creates `.env` placeholders, user fills credentials
- Use the installed design skills (impeccable, design-taste-frontend, frontend-design…) for UI work

## Phase 0 progress (2026-12-05)
- Actual versions: React 19, Vite 8, MUI 9 (no system props on Stack/Box → use `sx`), React Router 7, TanStack Query 5, Zod 4, Express 5, Prisma 7 (+ `@prisma/adapter-pg`, client generated to `server/src/generated/prisma`), TypeScript 6.0 (TS 7 not supported by typescript-eslint yet)
- Lint: ESLint (oxlint removed – Windows Application Control blocks its native file)
- Client + server done and verified (build, lint, `/api/health` responds)
- PostgreSQL **19** installed by user (service `postgresql-x64-19`, port 5432, auto start); DB `abiholidays` created
- `server/.env` created (DB password, JWT secret, admin password generated); Cloudinary keys left empty for the user

## Phase 1 progress (2026-12-05)
- `server/prisma/schema.prisma` written – all models from plan section 4 (validated, client generated)
- Hero cards: `Package.showInHero` flag; group departure: `Package.isGroupDeparture`
- Enquiry keeps `itemTitle` snapshot so it survives if the package/tour/vehicle is deleted
- Default site content in `server/src/config/defaultSettings.ts` (sample text, placeholder phone/address)
- `server/prisma/seed.ts` – admin, settings, currency (INR base + starting rates), stats, why-us, destinations, 4 sample packages, 3 tours, 3 vehicles (picsum.photos sample images); safe to re-run
- Migration `init` applied, seed run (idempotent – verified by running twice), `/api/health` → database connected
- ✅ Phase 0 + Phase 1 complete

## Working style (confirmed 2026-12-05)
- User: build all remaining phases without asking for per-phase confirmation; full access given
- Still ask for things only the user can do (credentials, real content, blocked permissions)

## Phase 2 – Backend API (done 2026-12-05)
- Public + admin REST API, JWT cookie auth, Zod validation, rate limits, Cloudinary upload (needs keys)
- Exchange rates: open.er-api.com, all ~166 currencies stored, 12 h refresh job + manual override
- Smoke test: `npm run test:smoke` in `server/` (server running) – 56/56 pass

## Phase 3 – Admin panel (done 2026-12-05)
- `/admin`: dashboard, enquiries inbox (status, notes, call/WhatsApp/email), packages (full editor), tours, vehicles, destinations, homepage content, contact & social, currency, site settings, profile
- Images: upload (Cloudinary) or paste a URL; uploads return 503 until Cloudinary keys are in `server/.env`

## Phase 4 + 5 – Public website & currency (done 2026-12-05)
- Pages: `/` home, `/packages` (filter by destination + trip length), `/packages/:slug` detail, 404
- Home order: hero (3 hero packages) → search bar → featured group departure + stats → packages → tours → vehicles → about → founder → why us → mission/vision → CTA (WhatsApp) → booking (tabs + contact + map) → currency converter → footer
- Every section can be hidden (admin → Homepage content → Show / hide sections)
- NEW admin setting: **Section headings** – heading + intro text of packages, tours, vehicles, why us, booking, converter sections are editable
- Tour / vehicle / package “Enquire” opens a pre-filled popup; floating WhatsApp button; sticky header with utility strip
- Currency: header selector (saved in the visitor's browser), every price converts; converted prices ≥ 100 shown in whole units; Google-style converter in its own section + header icon popup; both follow the admin on/off switches
- Logo: default logo file is cropped to the lettering in the header/footer/admin (an uploaded logo is shown as-is)
- Sample photos: real, freely licensed Wikimedia Commons photos of each destination/vehicle, stored in `client/public/samples/` (credits + licences in CREDITS.md there). Replace from admin, then delete the folder
- Founder photo left empty → shows initials block (no fake person photo)
- Sample social links (facebook/instagram/youtube home pages) set so the hero social bar shows – replace in admin → Contact & social
- Image fields now also accept site paths like `/samples/bali.jpg`

## Phase 6 – Polish & SEO (done 2026-12-05)
- Page titles, meta description and Open Graph tags per page; `/sitemap.xml` (active packages) and `/robots.txt` from the server; `SITE_URL` env (default https://abiholidays.in)
- Checked in browser at desktop and 390 px mobile; no horizontal overflow; enquiry submitted end to end (test row deleted)
- Reduced-motion respected; branded focus ring, selection, scrollbars
- Design detector: no findings
- Known: main JS bundle ~234 kB gzip (MUI); hero sample photo ~640 kB (Cloudinary uploads will be optimised)

## Waiting on the user / client
- [x] Cloudinary keys added – upload, serve and delete tested OK on 2026-12-05 (needs a server restart after any .env change)
- [ ] Real content: phones, email, WhatsApp, address, map link, founder name/photo/message, about text, packages, tours, vehicles, photos
- [ ] Phase 7 (Hostinger deployment) – later, when the user says so

## Pending / to discuss
- [x] Reference site review, feature list, DB schema, image storage, enquiry notifications, phase plan – all decided above
- [ ] Hosting / deployment – Phase 7, later

## Change requests (2026-12-05)
- Package detail page: details strip (group size / hotels / meals / departures) redesigned – divided columns, icon in a teal circle, small caps label, bold value; empty details are hidden
- NEW pages: `/tours` (filter by location + duration) and `/vehicles` (filter by type + passengers), same layout as `/packages` (no per-item pages). Menu links Tours / Vehicles now open these pages; homepage sections got "View all tours / vehicles" buttons; both pages are in the sitemap. Page heading + intro come from admin → Homepage content → Section headings
- Admin package editor: removed the "Search engines (optional)" panel (URL name, page title, description). Web address is made from the title automatically; page title/description fall back to the package title and short description
- Loading animations (public site), in `client/src/components/common/Loaders.tsx`:
  - First load: logo gently "breathing" above a thin teal→gold bar sweeping across; fades in after 0.15 s so fast loads never flash it
  - Page change: slim teal→gold bar across the top of the window
  - Lists (/packages, /tours, /vehicles): placeholder cards shaped like the real cards, with a soft shimmer
  - Package page: placeholder banner, details strip and text
  - With "reduce motion" switched on in the device, the animations stay still
- Production ("host level") run, 2026-12-05: the Node server now also serves the built website (`client/dist`), so one app runs everything – the same way Hostinger will run it
  - `npm run build` at the project root, then `npm start` (or `node server/dist/server.js`) with `NODE_ENV=production`
  - Security headers allow Cloudinary / https images, MUI styles and the Google Maps embed; hashed files cached for a year, pages never stale
  - New env: `COOKIE_SECURE` (only set `false` to test production over plain http, never on the live site), `CLIENT_DIST` (optional)
  - Tested locally on port 8080 (also reachable on the office Wi-Fi via the PC's IP): all pages, API, sitemap, robots, admin login OK
