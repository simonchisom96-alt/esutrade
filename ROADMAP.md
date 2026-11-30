# ESUTRADE — Full Product Roadmap

The source of truth is the uploaded **ESUT Campus Super-App — Full Development Blueprint** (25 pages). The current implementation is a first interactive ecosystem preview, not a claim that all cloud modules are live.

## Current preview
- [x] Green/white marketplace foundation and listing discovery.
- [x] Ecosystem hub navigation covering every major blueprint area.
- [x] Local-preview campus feed, status updates, group creation, group-buy requests, barter/skill exchange and gig notices.
- [x] 24-hour expiry metadata in the local status preview.
- [x] “powered by simon says.ai” on both current pages.
- [x] PWA service worker precaches the ecosystem hub and seller storefront.
- [x] ESI-style branded launch overlay on marketplace and ecosystem pages.
- [x] Disable text selection globally while preserving text entry in form controls.
- [x] Seller identity code, QR generator and public seller storefront route (cloud seller data still requires Firebase setup).

## Blueprint modules and delivery order

### 1. Foundation
- Firebase Authentication, ESUT student validation, student profile and digital ID/QR.
- Shared PWA app shell, theme/accessibility system, privacy/consent.
- Cloud Storage, push notifications and module-by-module database security.
- Decision to retain the owner-supplied Firebase Realtime Database URL for the current prototype; the PDF recommends Firestore for the full-scale data model. Revisit migration/dual-database design before large-scale launch.

### 2. Communication
- Shared real-time messaging engine.
- Direct chats, presence, voice notes, media, replies, reactions, delivery/seen ticks, forwarding, starred and disappearing messages.
- Groups with admin controls, invite links and member management.
- Communities containing announcement and member groups.
- One-way channels with follows and reactions.
- 24-hour status, privacy lists, viewers and status replies.
- One-to-one voice/video calls later; group calls last.

### 3. Student cooperation and commerce
- Marketplace listings and seller storefronts.
- Buyer-to-buyer wanted posts, group buying, bulk requests and shared shopping coordination.
- Barter, skill exchange, referrals and peer recommendations.
- Student gigs/project listings, applications and reviews.
- Business directory, internship/IT placement directory and print-on-demand.
- Reuse the same identity, chat and moderation infrastructure everywhere.

### 4. Academic tools
- CGPA and target CGPA (confirm ESUT grading scale first).
- Searchable past-question/course-material archive with reports and moderation.
- Manual course/result entry first; portal integration only with ESUT IT cooperation.
- Anonymous course/lecturer feedback with anti-abuse controls.

### 5. Campus life
- Events, tickets, QR check-in and elections/voting.
- Lost-and-found.
- Housing listings and roommate profiles.
- Transport/ride pooling only after identity, privacy and real-world safety review.

### 6. Money and payments — gated
- Wallet, transaction history, bills, escrow and print/vendor settlement.
- Payment-provider webhooks and server-side ledger only; never trust client-side balance writes.
- Any lending/rotational savings or financial product requires separate legal, provider and operational review. No financial product is active in the preview.

### 7. Safety and welfare — gated
- Emergency medical profile, SOS and incident reporting only after confirmed ESUT medical/security response partners, strict access control and tested escalation procedures.
- Sensitive medical information and precise location require explicit opt-in and limited access.

### 8. Intelligence and platform-wide
- Read-only campus assistant grounded in approved current data.
- Notifications/preferences, offline persistence, data saver, accessibility controls, privacy/consent, data export/deletion and rewards.
- Shared reward points only after the ESI/ESUTRADE economy relationship and abuse controls are defined.

## Technical launch gates
- Add Firebase Web App config; current configuration placeholders are not sufficient for sign-in.
- Deploy and test restrictive rules for each collection/path.
- Add Storage upload policies, server-side validation, rate limits, moderation and anti-spam controls.
- Configure push notifications and scheduled cleanup functions where required.
- Verify ESUT student identity using an authorised process; do not expose matric numbers publicly.
- Replace the temporary ESUT-inspired SVG with an approved crest.
- Test all modules on Android Chrome and the production PWA host.

## Status terminology
- **Preview:** local-only interactions in this browser.
- **Planned:** mapped in the blueprint but not implemented.
- **Gated:** deliberately disabled until external technical, legal, campus or safety requirements are satisfied.

## Marketplace iteration (current)
- [x] Remove seeded/fabricated marketplace products; show only actual database listings.
- [x] Remove visible sign-in prompts from marketplace home; use anonymous Firebase identity when configured.
- [x] Require a seller meetup/pickup location for new listings.
- [x] Add Leaflet/OpenStreetMap location picker, place search, tap-to-pin and opt-in GPS.
- [x] Add buyer map preview and Google Maps directions handoff.
- [x] Add one-rating-per-Firebase-identity seller feedback and public rating aggregate.
- [x] Add animated card entrance, image hover, modal transitions and button effects with reduced-motion support.
- [ ] Add verified-purchase reviews tied to completed orders once an order-confirmation flow exists.
- [ ] Activate Firebase config, anonymous auth, database rules and Storage rules, then test across separate devices.
