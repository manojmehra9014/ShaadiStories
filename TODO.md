# ShaadiStories — TODO and Roadmap

This checklist tracks work that is not yet complete in the current repository. Priorities are suggested engineering order, not delivery commitments.

## P0 — Verify the current foundation

- [x] Install dependencies and run `npm run build`; fix all TypeScript and Vite build errors.
- [x] Add a GitHub Actions workflow that installs dependencies and runs the production build on pushes and pull requests.
- [ ] Create a Supabase project for a test environment and apply `supabase/schema.sql`.
- [ ] Configure `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` and Auth redirect URLs in local and hosting environments.
- [ ] Verify email magic-link sign-in, session restoration and sign-out on mobile Safari and desktop browsers.
- [ ] Verify create, edit, save, publish, reload and delete flows using real Supabase persistence.
- [ ] Verify a public `/i/:slug` page loads in a fresh/incognito browser and only published invitations are visible.
- [ ] Verify guest RSVP submission and owner-only RSVP reading with separate guest and owner accounts.
- [ ] Review and test every RLS policy using anonymous and authenticated test sessions.
- [ ] Confirm invitation ownership is assigned to the authenticated user and that one user cannot read, update or delete another user's records.
- [ ] Test duplicate slugs, missing fields, invalid dates, long text and network/API failures.

## P1 — Fix product and data-flow gaps

- [x] Gate cloud dashboard and invitation creation/editing behind sign-in. Track remaining session/ownership integration tests in [issue #1](https://github.com/manojmehra9014/ShaadiStories/issues/1).
- [ ] Add dedicated loading states to dashboard, public invitation and RSVP views. Error notices and empty states are present.
- [x] Fix editor Preview mode so the editor panel hides correctly.
- [x] Refresh the RSVP list after new submissions and handle failed response loading visibly. Owner RSVP view has a Refresh button with a visible error notice.
- [ ] Add a server-backed unique-slug availability check before publishing (friendly database conflict message is implemented).
- [ ] Ensure invitation and RSVP IDs use the database-generated UUID strategy consistently in cloud mode.
- [ ] Review the `owner_id` default and insert/upsert behavior against the RLS policies; add integration coverage.
- [ ] Decide and document whether local demo drafts can be migrated into a signed-in Supabase account.
- [x] Show a clear notice when public invitation lookup fails or the network is unavailable.
- [ ] Add accessible labels, keyboard focus states, dialog focus management and reduced-motion checks.

## P1 — Security and privacy

- [x] Add a server-side RSVP Edge Function with validation and per-IP/per-invitation rate limiting (5 attempts per 10 minutes). Apply migration and deploy function before production. Track rollout verification in [issue #2](https://github.com/manojmehra9014/ShaadiStories/issues/2).
- [x] Add client-side length, required-field, URL and RSVP input validation.
- [x] Validate RSVP name, attendance, guest count and message in the server-side Edge Function.
- [x] Add an owner dashboard action to remove inappropriate RSVP responses.
- [ ] Add RSVP spam monitoring and alerting.
- [ ] Review the public storage bucket decision; document which assets are public and avoid uploading private guest data.
- [ ] Add image MIME/type/size validation and safe upload paths before enabling user uploads.
- [ ] Add privacy policy, terms of service and a clear data-retention/deletion process.
- [ ] Ensure no Supabase service-role key or other secret is bundled into client assets.

## P2 — Core invitation experience

- [ ] Implement real image upload, preview, crop and replacement using Supabase Storage.
- [x] Render the selected cover image in the invitation preview and public page. Editor accepts an https cover photo link; the card and cover fall back to the template photo. Real uploads remain under the Storage item above.
- [x] Implement optional music playback with user-controlled play/pause and sensible mobile behavior. YouTube audio starts on the tap that opens the card; play/pause control in the invitation.
- [ ] Add richer invitation sections such as photo gallery, family details, map/directions link and dress code.
- [ ] Add more editable templates and ensure template changes preserve invitation content.
- [ ] Add language/localization support, including Hindi and regional wedding copy.
- [x] Add guest RSVP export (CSV) and summary counts by attendance. Counts for accepting, maybe, declining and expected guests.
- [ ] Add invitation preview metadata and social share image/title/description for messaging apps.
- [x] Add a live wedding countdown to invitation previews and public pages.
- [ ] Add timezone-aware countdown handling and a calendar event download.

## P2 — Reliability and quality

- [ ] Add unit tests for data helpers, slug generation and invitation model behavior.
- [ ] Add component tests for editor fields, preview rendering, countdown boundaries and RSVP validation.
- [ ] Add end-to-end tests for create → publish → guest RSVP → owner review.
- [ ] Test responsive layouts on common iPhone and Android viewport sizes.
- [ ] Add error monitoring and structured client-side diagnostics without collecting unnecessary personal data.
- [ ] Add database backup and recovery notes for the Supabase project.
- [ ] Add dependency update and vulnerability review cadence.

## P3 — Business and scale features

- [ ] Define pricing, free-tier limits and paid feature boundaries.
- [ ] Integrate payments only after pricing, tax, refund, webhook and subscription lifecycle requirements are documented.
- [ ] Add transactional email notifications for new RSVPs and invitation updates.
- [ ] Add custom domains and domain verification for published invitations.
- [ ] Add invitation analytics with privacy-aware view and RSVP metrics.
- [ ] Add admin/support workflows and audit logs for sensitive operations.
- [ ] Add quotas for storage, invitations and RSVP volume.

## Release checklist

- [ ] Production build passes in CI.
- [ ] Supabase schema and RLS have been reviewed and tested.
- [ ] Production environment variables and Auth redirect URLs are configured.
- [ ] Public invitation and RSVP flows pass end-to-end tests.
- [ ] Privacy, terms and support contact are published.
- [ ] Hosting deployment and deep-link refresh behavior are verified.
- [ ] Monitoring, backups and rollback procedure are documented.

## Working agreement

- Move an item to Done only after the feature is implemented and verified.
- Keep architecture documentation in [ARCHITECTURE.md](./ARCHITECTURE.md) aligned with shipped code.
- Do not mark a feature complete based only on a UI mock or placeholder field.

## P1 — Visual direction and experience redesign (next design milestone)

### Design direction — approved constraints
- [ ] Move the landing page toward a premium, editorial wedding-studio experience: clear story-first hierarchy, fewer competing decorative elements, stronger photography and calmer whitespace.
- [ ] Use **AI-generated, photorealistic wedding photography and visual assets** as the primary imagery. Do not use illustrated artwork, clip-art, hand-drawn floral ornaments, emoji/glyph decorations or generic vector wedding art.
- [ ] Create a consistent AI image set for the hero, each template card, feature section and invitation cover/gallery. Keep real people, Indian wedding settings, fabric, jewellery, architecture, lighting and skin tones natural; avoid text, logos, watermarks and artificial-looking faces inside generated images.
- [ ] Replace the current mixed Unsplash/placeholder/SVG image set with owned, consistently art-directed AI-generated assets. Keep image URLs/assets centralized so they can be replaced without editing page markup.
- [ ] Treat UI elements as interface components, not artwork: use real image crops, typography, borders, subtle gradients and restrained CSS geometry. Remove ornamental Unicode symbols where they act as fake illustrations.

### Proposed landing-page layout
- [ ] **Header:** compact sticky navigation, clear primary action (“Create invitation”), secondary “Explore designs”; mobile menu remains accessible and easy to close.
- [ ] **Hero:** two-column editorial composition on desktop (copy + one strong AI wedding photograph); on mobile stack copy, CTA and image in that order. Keep one primary CTA and one low-emphasis preview/explore link.
- [ ] **Trust strip:** concise proof points directly after hero; avoid decorative filler.
- [ ] **Template discovery:** section intro + category filters + responsive image-led cards. Desktop 3–4 columns, tablet 2 columns, mobile 2 columns only when card text and CTA remain readable; otherwise 1 column. Use consistent image ratios and visible touch-friendly actions.
- [ ] **How it works:** three short numbered steps with simple line icons and clear outcomes.
- [ ] **Feature showcase:** one large real product preview/editor screenshot paired with concise benefits; avoid floating UI fragments that do not demonstrate the product.
- [ ] **Closing CTA + footer:** one decisive action, compact footer, no oversized decorative flower/ornament artwork.
- [ ] **Dashboard/editor/public invitation:** use the same type, spacing, color and button system; prioritize task clarity and preview visibility over ornamental styling.

### Motion system — purposeful, restrained and performant
- [ ] Define one motion language across the landing page, template cards, editor and public invitation. Motion must explain hierarchy or state, not decorate every element.
- [ ] Hero entrance: 500–700 ms total, opacity + 16–24 px vertical movement; stagger children by 70–100 ms. Avoid large 3D rotations and long intro delays.
- [x] Scroll reveals: 450–650 ms, translateY 20–28 px, once per section; avoid reversing/replaying content on every small scroll movement.
- [ ] Template cards: hover lift 3–4 px and image scale 1.02–1.035 over 220–300 ms; no card tilt on touch devices. Keep CTA visible on keyboard focus and touch.
- [ ] Primary buttons: 160–220 ms color/position feedback; pressed scale 0.98. Never delay the action behind animation.
- [x] Invitation opening: one short cover reveal (700–1000 ms), then names and event details; scroll sections use subtle fade/translate only. Avoid continuous floating petals, repeated rotations and competing entrance effects.
- [ ] Three.js scene: optional progressive enhancement only. Pause rendering when off-screen or tab-hidden, respect reduced motion, and provide a static photographic fallback on low-power/mobile devices.
- [ ] Respect `prefers-reduced-motion` in every animation system (GSAP, CSS, Three.js and Framer Motion); remove continuous loops and parallax when enabled.
- [ ] Keep animations on transform/opacity where possible; avoid animating layout dimensions, heavy blur, large filters or expensive clip-path effects on mobile.

### Design-system and responsive acceptance checks
- [ ] Establish 8 pt spacing tokens; base page gutters 24 px mobile / 40 px tablet / 64 px desktop; content max-width 1280 px.
- [ ] Typography: display 48–64 px desktop / 36–44 px mobile; body 15–16 px; supporting copy never below 12 px for essential content.
- [ ] Use a restrained palette: paper `#FCFAF6`, ink `#292225`, wine `#692C40`, muted text `#766B6B`, gold accent `#B68D58`, border `#E9E0D7`. Verify text contrast before release.
- [ ] Standardize radii (12 px controls, 16–20 px cards), focus rings, hover/pressed/disabled states and 44 px minimum touch targets.
- [ ] Define and test loading, empty, error, disabled and success states for dashboard, template loading, editor save/publish and RSVP flows.
- [ ] Verify layouts at 360 px, 390 px, 768 px, 1024 px and 1440 px; test keyboard navigation, visible focus, screen-reader labels and reduced motion.

### Codebase review findings to resolve during redesign
- [ ] Consolidate overlapping styling layers in `src/styles.css` and `src/premium.css`; remove duplicate/conflicting rules after visual regression checks.
- [ ] Audit the current GSAP + CSS + Framer Motion animation ownership to prevent multiple systems animating the same element.
- [ ] Fix the Three.js scene lifecycle: stop its animation loop when off-screen/tab-hidden, avoid continuous work under reduced motion, and ensure renderer/material/geometry cleanup remains complete.
- [ ] (Nearly done: every template's card now uses a photo arch with an initials seal and no glyph ornaments, and Sacred Union shows the cover photo. Open question: the Rajwada template's drawn SVG marigold garland breaks the asset rule below but defines that template.) Replace decorative glyph-based invitation headers in `InvitationPreview.tsx` and related template components with image-led, AI-generated visual compositions; retain accessible text content and editable invitation data.
- [ ] Remove duplicate template imagery and ensure every template has its own art-directed image, alt text and responsive crop.
- [ ] Add visual regression screenshots for landing, template gallery, dashboard, editor, public invitation and RSVP states before and after the redesign.

**Asset rule:** AI-generated photography and photo-real visual elements only for decorative/hero/template imagery. No stock artwork, illustration packs, clip art, ornamental SVG drawings or text baked into images. Product UI controls and functional icons remain native components.
