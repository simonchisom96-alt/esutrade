# ESUTRADE — Product Roadmap

The uploaded **ESUT Campus Super-App Blueprint** is the long-term product reference. ESUTRADE starts with the marketplace and student-business discovery, then grows into the wider campus platform in deliberate phases.

## Phase 1 — Marketplace foundation (in progress)
- Green/white mobile-first design and ESUT branding
- Browse listings, category filters, search and sorting
- Post products, services and student-business advertisements
- Seller identity, saved listings and listing details
- Firebase Realtime Database connection and safe initial rules
- PWA shell and offline app-shell caching

## Phase 2 — Accounts, student profiles and trust
- Google/email authentication
- Student profile: name, matric number, department, level, photo
- Verification workflow and digital student ID/QR
- Seller storefronts, business pages and ratings
- Report listing, block seller, moderation dashboard
- Privacy controls and account/data deletion

## Phase 3 — Buyer/seller communication
- One-to-one chat shared by marketplace and other modules
- Message delivery/seen state, replies, reactions, media and reporting
- Groups, communities, channels and 24-hour status updates
- Push and in-app notifications

## Phase 4 — Marketplace and opportunities
- Buy/sell listings with photo upload, availability and sold status
- Student gigs and project marketplace with applications
- Internship and IT placement directory
- Print-on-demand vendor listings and order workflow
- Lost and found board

## Phase 5 — Campus life
- Events, tickets and QR check-in
- Housing and roommate directory
- Ride-share and shuttle pooling
- Campus announcements and opportunity discovery

## Phase 6 — Academic tools
- CGPA and target CGPA calculator (confirm ESUT grade scale before launch)
- Past questions and course-material archive
- Manual course/result records first; portal sync only with institutional approval
- Course and lecturer feedback

## Phase 7 — Payments (separate security and compliance review required)
- Wallet and transaction history
- Payment-provider integration
- Escrow and dispute handling
- Print-order payment flows
- No real-money wallet or escrow is enabled in the current starter build. Server-side verification and an appropriate provider/operational review are prerequisites.

## Phase 8 — Safety and welfare (only after real response partners are confirmed)
- SOS and emergency profile
- Incident reporting and restricted admin review
- Medical appointments, drug availability and blood-donor opt-in
- These must not be advertised as live until ESUT's relevant teams have agreed to operate them.

## Phase 9 — Intelligence and platform-wide features
- Campus assistant with read-only access to approved current platform data
- Offline-first and data-saver controls
- Accessibility settings
- Privacy/consent, download/delete data
- Notification preferences and reward economy

## Phase 10 — Advanced communication
- One-to-one voice/video calling
- Group calling only after reliable infrastructure and operational costs are assessed

## Architecture decision for this project
The owner supplied `https://passcode-3de5f-default-rtdb.firebaseio.com`; ESUTRADE therefore starts with **Firebase Realtime Database**. The source blueprint recommends Firestore for complex search/filtering, but this implementation follows the supplied database requirement. Search/filtering is initially performed client-side; indexes and query strategy will need review as data volume grows.

## Launch gates
- Add the Firebase Web App config (the database URL alone is not enough for Firebase Authentication).
- Enable a sign-in provider.
- Deploy restrictive database rules from `database.rules.json`.
- Replace the temporary ESUT-inspired SVG mark with an approved official ESUT logo file.
- Add image storage and server-side moderation/anti-abuse protections before public launch.
- Test on Android Chrome and the intended hosting platform.
