# Lumera Health — React + Vite Website

A complete, functional, premium healthcare website built strictly from `Lumera_Full_Style_Prompt.json`:
public site + online booking + patient portal + clinic admin dashboard + telehealth video room +
AI concierge / live chat. Fully responsive for PC, tablet and mobile. No backend needed — all data
is seeded locally and persisted in `localStorage`, so every flow (book → portal → admin confirm →
patient sees it) works end to end in the browser.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run preview    # http://localhost:4173
```

Requirements: Node 18+ (built/tested on Node 24). Dependencies are only `react`, `react-dom`,
`react-router-dom` (+ Vite tooling). No UI kit, no chart/icon/animation libraries — every icon,
avatar, chart, orb/capsule and the map are hand-rolled inline SVG, so there are **zero raster
images** to download.

## Demo sign-in

Open **Sign in** and pick a role (credentials are prefilled, any valid email/password works):

- **Patient — Amelia Hart** → `/portal`
- **Clinic Admin — Dr. Sofia Rahman** → `/admin`

Use *Settings → Reset demo data* (either side) to restore the original seed data.
Data lives under the `lumera-health-v1` key in `localStorage`.

## Routes

| Area | Routes |
|---|---|
| Public | `/` `/services` `/services/:id` `/doctors` `/doctors/:id` `/about` `/telehealth` `/contact` |
| Booking | `/book` (supports `?service=` and `?doctor=`) `/manage` (reschedule/cancel by reference) |
| Auth | `/signin` (patient/admin role switch) |
| Patient portal | `/portal` `/portal/appointments` `/portal/records` `/portal/consultations` `/portal/billing` `/portal/messages` `/portal/settings` |
| Telehealth room | `/visit/:appointmentId` (try `/visit/demo`) |
| Clinic admin | `/admin` `/admin/appointments` `/admin/patients` `/admin/calendar` `/admin/services` `/admin/finance` `/admin/website` `/admin/messages` `/admin/notifications` `/admin/settings` |

## What actually works (no dead buttons)

- **Booking:** 4-step flow (service → doctor/first-available → real 14-day slot picker with
  taken/blocked slots disabled → validated details) issuing a booking reference; the appointment
  instantly appears in the patient portal and the admin schedule. Reschedule/cancel from portal,
  admin, or `/manage` by reference + email.
- **Patient portal:** next-visit hero, KPIs, health-summary progress, appointments
  (join/reschedule/cancel), searchable medical records with detail view + download, consultations,
  billing with a validated pay-now flow that marks invoices paid, care-team messaging with
  auto-replies, persisted settings/toggles.
- **Clinic admin:** KPI cards + SVG area/bar/donut/sparkline charts, appointment management
  (confirm / check-in / complete / cancel, search + filters, CSV export), patient directory with
  detail drawer, week calendar with slot blocking, finance analytics + transactions, service
  management (toggle/edit/add — changes reflect on the public site and booking immediately),
  website settings (chat on/off really hides the widget, auto-confirm, specialty rebrand themes),
  messages, notifications, settings.
- **Telehealth:** pre-join device check, in-call room with timer, mic/camera/captions/chat toggles,
  picture-in-picture self view, in-visit chat with doctor replies, end-of-visit summary.
  (Simulated video with illustrated avatars — no camera/mic is accessed.)
- **AI concierge + live chat:** floating “Ask Lumera” widget, rule-based assistant (booking,
  services/prices from live store data, doctors, hours, telehealth, payments), quick replies,
  routes into booking, live-chat mode with care-team replies. It **never diagnoses or prescribes**,
  escalates emergency keywords to the urgent line, and always shows the emergency disclaimer.

## Spec adherence — 29 presentation pages → website screens

| # | Spec page | Realised as |
|---|---|---|
| 1 | Cover | Home hero + brand system (logo, aurora, glass cards, stats) |
| 2 | Research & creative direction | About values (“Calm over clinical”) + design tokens throughout |
| 3 | Design system | `src/index.css` tokens/components (buttons, chips, glass, cards, badges) |
| 4 | Homepage hero | `/` hero exactly as specified |
| 5–6 | Homepage complete layout | `/` services, doctors, how-it-works, testimonials, FAQ, CTA, footer |
| 7 | About us | `/about` |
| 8 | Doctor profile | `/doctors/:id` |
| 9 | Services & specialties | `/services` + `/services/:id` |
| 10 | Appointment booking | `/book` |
| 11 | Contact & manage booking | `/contact` + `/manage` |
| 12 | Online consultation | `/visit/:id` video room |
| 13 | Telehealth journey | `/telehealth` |
| 14 | Patient portal overview | `/portal` |
| 15 | Patient appointments & records | `/portal/appointments`, `/portal/records`, `/portal/consultations` |
| 16 | Patient billing & settings | `/portal/billing`, `/portal/settings`, `/portal/messages` |
| 17 | Clinic dashboard overview | `/admin` |
| 18 | Appointment management | `/admin/appointments` |
| 19 | Patient management | `/admin/patients` |
| 20 | Calendar & scheduling | `/admin/calendar` |
| 21 | Financial analytics | `/admin/finance` |
| 22 | Services & website management | `/admin/services`, `/admin/website` |
| 23 | AI concierge | Chat widget (AI mode) |
| 24 | Live chat | Chat widget (live mode) + `/admin/messages` |
| 25 | Responsive design | Whole site: PC 1440/1920, tablet, mobile 390/360, bottom-nav dashboards |
| 26 | Motion language | Transform/opacity animations, floating 3D elements, scroll reveals, reduced-motion support |
| 27 | Additional premium features | FAQ, testimonials, trust/compliance chips, downloads, CSV export |
| 28 | Universal customisation | Home specialty strip + Admin → Website rebrand themes (Dental, Dermatology, Pediatrics, Physiotherapy, Veterinary, Cardiology) |
| 29 | Closing | CTA bands + footer with urgent line and compliance notes |

Exact spec data is used throughout: Dr. Sofia Rahman (MD, FACP, 18 yrs), Dr. Daniel Okafor,
Dr. Priya Nair, Dr. Marcus Lee, Dr. Amina Yusuf; patients Amelia Hart, Raj Patel, Mei Tanaka,
Grace Mensah, Noah Bennett, Omar Haddad, Lena Fischer; 128 Meridian Avenue, Suite 400;
+1 (555) 013-2024; urgent +1 (555) 013-9111; care@lumera.health; stats 15+ yrs / 38,000 patients /
24 specialists / 98% / 4.9 from 2,310 reviews; the six generic services with spec copy.
Colours, gradients, radii, shadows, glass recipe, logo construction, avatar presets and chart
recipes follow `design_tokens`, `reference_css` and `svg_assets` in the prompt.

**Honest deviations:** (1) Doctor/patient imagery is illustrated SVG avatars per the spec's avatar
system — swap for licensed photography in production. (2) Dates are generated relative to “today”
so booking/portal/admin always show live upcoming visits, instead of fixed January 2027 dates.
(3) Video, chat replies, payments and email/SMS are simulated client-side; wire to real
providers (e.g. Twilio/LiveKit, Stripe, an EHR API) for production. (4) Inter Display is not on
Google Fonts, so headlines use Inter with tight tracking + Lora italic accents, as the spec allows.

## Performance

- Route-level code splitting (`React.lazy`): public, booking, portal, admin, auth, telehealth and
  chat are separate chunks — **portal/admin code never loads on the homepage** (verified in a
  headless browser: homepage fetches only vendor + app shell + CSS + public + chat, with booking
  prefetched on idle).
- Production chunks (gzip): vendor 54.2 kB, app shell 19.2 kB, CSS 7.7 kB, Public 14.4 kB,
  Chat 5.2 kB → **≈101 kB gzip initial route**. Lazy areas: Booking 7.1 kB, Portal 11.0 kB,
  Admin 13.8 kB, Telehealth 4.9 kB, Auth 3.2 kB.
- Vite tuned: manual vendor chunk, esbuild minify, ES2020 target, CSS code splitting, no
  sourcemaps, sensible asset inlining. Fonts: only used weights, `display=swap`, preconnect.
- Animations are transform/opacity only, `prefers-reduced-motion` respected, reveals via
  IntersectionObserver, skeletons reserve layout space (no CLS), charts/lists memoized.
- Local preview (headless Chromium): homepage DOMContentLoaded ≈ 85–170 ms, no horizontal
  overflow at 1440×900 or 390×844 across all key routes.

## Rebranding (per spec)

Change four things and the whole platform re-skins: brand name/logo (`src/components/ui.jsx` +
`CLINIC` in `src/store/store.jsx`), palette tokens (top of `src/index.css`), services/doctors data
(`src/store/store.jsx`), and avatar presets → photography. Layout, booking, dashboards and chat
stay untouched. Specialty themes are previewable in **Admin → Website**.

## Project structure

```
src/
  App.jsx               routes + lazy code splitting
  index.css             design system (tokens, components, responsive)
  store/store.jsx       seeded data store + localStorage persistence + actions
  components/ui.jsx     logo, icons, avatars, 3D elements, charts, buttons, modal…
  components/chrome.jsx public nav/footer, dashboard shell, auth guard
  components/ChatWidget.jsx  AI concierge + live chat
  pages/Public.jsx      home, services, doctors, about, telehealth, contact
  pages/Booking.jsx     booking flow + manage booking
  pages/Portal.jsx      patient portal (7 screens)
  pages/Admin.jsx       clinic admin (10 screens)
  pages/Auth.jsx        sign-in / role switch
  pages/TelehealthRoom.jsx  video visit room
```

All people, prices, records and phone numbers are fictional placeholder data (555 range).
The AI assistant never diagnoses or prescribes; in an emergency call your local emergency number.
