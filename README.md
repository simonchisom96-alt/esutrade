# ESUTRADE — ESUT Student Economic Ecosystem

ESUTRADE is being developed as a campus-first student marketplace and community platform: buy and sell, discover student businesses, cooperate with other buyers, organise groups, share status updates, exchange skills and find opportunities.

## Current repository build
- Responsive green/white marketplace at `index.html`.
- Search, category filters, sorting, listing creation and saved listings.
- New ecosystem hub at `ecosystem.html` with navigation mapped to the supplied 25-page ESUT Campus Super-App blueprint.
- Interactive local-preview modules for campus feed posts, 24-hour status demos, group creation, group-buy requests, barter/skill-swap requests and student gig notices.
- Shared “powered by simon says.ai” footer on both current pages.
- PWA shell caching includes the ecosystem hub.
- Temporary ESUT-inspired SVG mark (not the official ESUT crest).

## UX and seller identity additions
- Branded dark-green launch screen inspired by the supplied ESUTRADE ZIP, shown on marketplace and ecosystem pages.
- Text selection disabled across app surfaces, while inputs, textareas and select controls remain selectable/editable.
- Seller code derived from the authenticated seller UID, QR code generation and a public storefront page listing that seller's active items.
- The seller code is a public profile identifier, not an authentication credential or proof of university verification.

## Blueprint coverage
The 25-page blueprint covers: PWA and student ID/verification; direct chat, groups, communities, channels, status, calls; safety/welfare; wallet, bills, escrow and thrift; CGPA, course archive, portal sync and lecturer feedback; gigs, internships, buy/sell and print-on-demand; events, elections, lost-and-found, housing and roommate matching; ride pooling; AI campus assistant; notifications, offline/data saver, accessibility, privacy/consent and rewards.

The ecosystem hub currently maps these modules in its navigation and clearly labels planned or restricted areas. The interactive feed/group/status/cooperation elements are a local browser preview, not shared cloud services yet.

## Firebase
The supplied Realtime Database URL is configured in `firebase-config.js`:
`https://passcode-3de5f-default-rtdb.firebaseio.com`

Cloud authentication and cross-device sync are not active until the Firebase Web App config is supplied and an authentication provider is enabled. The current placeholder API key and auth domain must be replaced with the public Web App config values from Firebase Console. Never place service-account keys or private server secrets in browser code.

The starter security rules in `database.rules.json` are prepared but have not been deployed. Review and test rules for every new module before enabling cloud writes.

## Important launch boundaries
- This is an independent student project, not an official ESUT service.
- The current social/community interactions save locally in the browser only.
- The uploaded `esutrade.zip` was reviewed as a feature reference: its branded launch overlay, global no-select behavior, shop profile pattern, unique seller identity and QR-based seller sharing inspired the current additions.
- Added a public seller storefront route (`seller.html?uid=...`) and QR/share controls on listing details. These require a Firebase-authenticated seller listing to resolve across devices.
- Wallet, payments, escrow, lending/thrift, medical/SOS and transport coordination are not live. They require appropriate provider, legal, privacy, campus-partner and safety reviews before launch.
- No real money is collected or held by this preview.
- Replace the temporary mark with an approved official ESUT logo asset before public launch.
- Test on Android Chrome and the chosen Cloudflare Pages deployment before inviting users.

## Development sequence
1. Complete Firebase configuration, account/profile and student verification.
2. Build one secured real-time messaging engine reused by direct chats, groups, communities, channels, status replies and marketplace enquiries.
3. Add cloud-backed feeds, status privacy/expiry, group invites, moderation, reporting and notifications.
4. Expand commerce: storefronts, buyer requests, group buying, barter/skill exchange, gigs, reviews and print workflows.
5. Add academic, events, lost-and-found, housing and curated opportunities.
6. Add regulated/high-risk modules only after proper operational and compliance review.
7. Finish voice/video calling and campus assistant once the shared foundation is stable.
