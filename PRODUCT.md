# Product

<!-- impeccable:product-schema 1 -->

> Written from the decisions the user confirmed in `PROJECT_NOTES.md` and `docs/PROJECT_PLAN.md`. The user asked not to be interviewed again ("don't ask me, just do it"). Lines marked *(inferred)* are assumptions to confirm later.

## Platform

web

## Users
- **Travellers**, mainly from India, planning an international holiday such as the Caucasus, Dubai, Bali, or Singapore and Malaysia. They compare packages, check prices in their own currency, and send an enquiry or message on WhatsApp. They mostly browse on mobile *(inferred)*.
- **Travel agents (B2B)** who resell packages *(the reference site offers B2B/B2C service)*.
- **One admin**, the ABI Holidays owner or staff, who updates every piece of content and works through incoming enquiries from `/admin` on a desktop or laptop *(inferred)*.

## Product Purpose
Show ABI Holidays' international packages, day tours and the client's own vehicles, then turn visitors into **enquiries**. There is no online payment. Success means a steady flow of good enquiries arriving in the admin panel, and an owner who can change any content without a developer.

## Positioning
- One company handles a complete international trip, including group departures with sharing-based pricing.
- It also runs **its own vehicles** for transfers and sightseeing.
- Prices can be viewed in any enabled currency.

## Operating Context
- Enquiry-first: every package, tour and vehicle leads to an enquiry form or WhatsApp.
- Enquiries are received **only in the admin panel**, with no email or WhatsApp alerts for now.
- The admin enters prices in **INR**. Visitors see them converted through a currency selector, and there's also a Google-style converter. Rates are live, and the admin can override them.

## Capabilities and Constraints
- **Public site:**
  - Sections: Packages, Tours, Vehicles, About, Founder, Why choose us, Mission and Vision, CTA, Booking, Contact, Currency converter.
  - Each package has its own detail page.
  - Tours and vehicles each have an enquiry popup.
- **Admin (`/admin`):**
  - a single admin login
  - add, edit and delete for packages, tours, vehicles, website content, contact details and address, currency settings and enquiries
  - images go to Cloudinary
- **Language:** English only.
- **Stack:** React 19 + MUI 9 + TypeScript, Express 5 + Prisma 7 + PostgreSQL.
- **Out of scope for v1:** reviews, the supplier API section, payments, customer accounts.

## Brand Commitments
- **Name:** ABI Holidays. The logo is at `docs/assets/abi-holidays-logo.jpg`: the letters ABI with an airplane and globe, and "HOLIDAYS" below.
- **Colors from the logo:** navy `#1E3A5F`, teal `#1F7A8C`, gold `#C9A55C`, off-white `#F5F3EE`. The user says these must replace the reference designs' teal.
- **Visual style is binding** and comes from the user's "Flat design travel" references in `docs/assets/`:
  - photo hero with a dark overlay
  - bold geometric uppercase headings that pair a solid word with an outlined word
  - dot grids and ◀◀◀◀◀ arrow rows
  - square buttons with a ▶ circle icon
  - white photo cards with a "READ MORE" button
  - solid service cards with line icons
  - big outlined numbers
  - a vertical social bar

  Only the **style** comes from these references. Their navbar, content and stock photos are not used.
- **Content structure** follows the reference site flyskytourism.com.

## Evidence on Hand
- **Logo:** yes.
- **Real photos, text, phone numbers, address and founder details:** **not provided yet.** All of these are sample placeholders and the admin will replace them. Don't invent testimonials, awards or customer counts beyond the sample stats the admin can edit.

## Product Principles
1. Every screen leads to an enquiry, through the form or WhatsApp, within one tap.
2. The admin owns every word and image, with nothing hard-coded.
3. Prices are honest and clear, in the visitor's currency, with sharing types spelled out.
4. Mobile visitors come first on the public site. The admin works fast on a desktop.

## Accessibility & Inclusion
WCAG 2.1 AA contrast, keyboard navigation and alt text *(inferred standard)*.
