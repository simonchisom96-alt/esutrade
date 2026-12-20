# ESUTRADE — ESUT Student Economic Ecosystem

ESUTRADE is being developed as a campus-first student marketplace and community platform: buy and sell, discover student businesses, cooperate with other buyers, organise groups, share status updates, exchange skills and find opportunities.

## Current repository build
- Responsive green/white marketplace at `index.html`.
- Search, category filters, sorting, listing creation and saved listings.
- New ecosystem hub at `ecosystem.html` with navigation mapped to the supplied 25-page ESUT Campus Super-App blueprint.
- Interactive local-preview modules for campus feed posts, 24-hour status demos, group creation, group-buy requests, barter/skill-swap requests and student gig notices.
- Shared “powered by simon says.ai” footer on both current pages.
- The web shell is being prepared for a dedicated Android APK wrapper; PWA installation and service-worker caching are not used.
- Temporary ESUT-inspired SVG mark (not the official ESUT crest).

## UX and seller identity additions
- Branded dark-green launch screen inspired by the supplied ESUTRADE ZIP, shown on marketplace and ecosystem pages.
- Text selection disabled across app surfaces, while inputs, textareas and select controls remain selectable/editable.
- Seller code derived from the authenticated seller UID, QR code generation and a public storefront page listing that seller's active items.
- The seller code is a public profile identifier, not an authentication credential or proof of university verification.

## Blueprint coverage
The 25-page blueprint covers: PWA and student ID/verification; direct chat, groups, communities, channels, status, calls; safety/welfare; wallet, bills, escrow and thrift; CGPA, course archive, portal sync and lecturer feedback; gigs, internships, buy/sell and print-on-demand; events, elections, lost-and-found, housing and roommate matching; ride pooling; AI campus assistant; notifications, offline/data saver, accessibility, privacy/consent and rewards.

The ecosystem hub currently maps these modules in its navigation and clearly labels planned or restricted areas. The campus feed, group/community/channel directories, status feed and request boards are wired for Firebase real-time sync through background guest access. Their live operation still depends on completing Firebase Web App configuration and deploying the matching security rules.

## Firebase
The supplied Realtime Database URL is configured in `firebase-config.js`:
`https://passcode-3de5f-default-rtdb.firebaseio.com`

ESUTRADE is designed for open access with no visible registration or sign-in screen. When configured, Firebase Anonymous Authentication creates a background guest identity so listings, posts, status, groups, memberships and chats can be associated with a device session. The Firebase Web App config is still incomplete: the current `apiKey`, `authDomain`, `storageBucket`, `messagingSenderId` and `appId` are placeholders and must be copied from Firebase Console. Anonymous Authentication must be enabled in the project. Never place service-account keys or private server secrets in browser code.

The security rules in `database.rules.json` are prepared for authenticated guest sessions, but deployment to Firebase has not been confirmed. Deploy and test them in Firebase Console before relying on cloud writes. Do not replace them with unrestricted public write rules.

## Important launch boundaries
- This is an independent student project, not an official ESUT service.
- The app may keep a local display cache for continuity, but Firebase is intended to be the shared source of truth once configured and its rules are deployed.
- The uploaded `esutrade.zip` was reviewed as a feature reference: its branded launch overlay, global no-select behavior, shop profile pattern, unique seller identity and QR-based seller sharing inspired the current additions.
- Added a public seller storefront route (`seller.html?uid=...`) and QR/share controls on listing details. These require a Firebase-authenticated seller listing to resolve across devices.
- Wallet, payments, escrow, lending/thrift, medical/SOS and transport coordination are not live. They require appropriate provider, legal, privacy, campus-partner and safety reviews before launch.
- No real money is collected or held by this preview.
- Replace the temporary mark with an approved official ESUT logo asset before public launch.
- Test on Android Chrome and the chosen Cloudflare Pages deployment before inviting users.

## Latest interface pass\n- Added a persistent desktop navigation path for Marketplace, Community, Stores & Groups, and Campus Map.\n- Reworked the homepage into a marketplace-first layout with a compact community hub, smaller cards, clearer hierarchy and less oversized empty space. The compact visual system is shared across marketplace, ecosystem, community, chat, profile, seller and campus-map pages.\n- No visible registration or sign-in workflow is required; anonymous Firebase identity runs in the background when enabled.\n- Disabled page-level pinch/keyboard zoom gestures and retained editable form fields; map controls remain available for map navigation.\n- Added stock quantity and availability fields to new marketplace listings and stock display on listing cards.\n- Removed the web manifest and service worker assets and added service-worker retirement on the marketplace page.\n- Seller ratings and written seller feedback already exist in the current code, but they are not yet verified against completed orders.\n\n## Current blockers before a full public launch\n- `firebase-config.js` still contains placeholder Web App credentials. Until the real public Firebase Web App config is entered and auth/storage/database rules are tested, cloud accounts, cross-device listings, media, chat and shared groups cannot be relied on.\n- Several ecosystem modules are local previews, not live multi-user services.\n- No Android wrapper project or signed APK is included in this repository yet. The Android WebView wrapper and bundled-asset/update mechanism still need to be added and built; the ESI Android wrapper source is needed to reproduce its update flow accurately.\n\n## Development sequence
1. Complete Firebase configuration, account/profile and student verification.
2. Build one secured real-time messaging engine reused by direct chats, groups, communities, channels, status replies and marketplace enquiries.
3. Add cloud-backed feeds, status privacy/expiry, group invites, moderation, reporting and notifications.
4. Expand commerce: storefronts, buyer requests, group buying, barter/skill exchange, gigs, reviews and print workflows.
5. Add academic, events, lost-and-found, housing and curated opportunities.
6. Add regulated/high-risk modules only after proper operational and compliance review.
7. Finish voice/video calling and campus assistant once the shared foundation is stable.

## Media uploads and deployment

- Marketplace listings accept up to five product photos (5 MB maximum per image).
- Group, community and channel profiles accept one icon image (strictly under 3 MB).
- Status updates accept up to five images/videos total, each strictly under 3 MB; status expires after 24 hours.
- Actual uploads use Firebase Storage; Realtime Database stores the media URLs and post metadata.
- Set the Firebase Web App config including the real `storageBucket` in `firebase-config.js`, enable Google sign-in, and deploy both `database.rules.json` and `storage.rules` before testing cloud uploads.
- Text-only demo content may be stored locally, but media uploads require an authenticated account and configured Firebase Storage.

### Cloudflare Pages settings (repository root)

- Framework preset: **None**
- Root directory: **/** (repository root)
- Build command: leave blank (no build step is required for this static HTML/CSS/JS project). If the dashboard requires a command, use `exit 0`.
- Build output directory: `.`
- Build watch paths: default.
- Git deployment: push to the connected production branch; Pages builds and publishes automatically.
- There is no separate Pages deploy command for Git-connected builds. For a manual CLI deployment, run `npx wrangler pages deploy . --project-name esutrade` from the repository root after authenticating Wrangler and creating the Pages project.

Do not set `npm run build`: this repository has no package.json or framework build script.

## QR identity, messaging and community notifications

- `profile.html`: public ESUTRADE profile, QR generation, QR image download/share, camera scanning and public seller/member details. Public profile fields are name, shop/business name and a short bio; email and phone are not exposed.
- `chat.html`: Firebase-backed direct and group conversations, typing indicator, @ tagging, replies, reactions, copy/delete-own-message, pinned messages, admin presence, group locking and member invitations by ESUTRADE UID.
- `community.html`: community notification feed with All, Unread, Urgent, Poll, Quiz, Image and Saved filters; search, mark-all-read, manual refresh, browser alert permission and message/image/poll/quiz broadcast composer.
- Community broadcasts require a Firebase Authentication custom claim `admin: true`, assigned securely by a trusted Firebase Admin SDK environment.
- Chat lists are indexed privately at `userChats/{uid}`; room reads are restricted to members. Deploy the updated `database.rules.json` and `storage.rules` before testing cloud features.

This is an original ESUTRADE implementation of familiar messaging/community workflows, not WhatsApp software or full feature parity. End-to-end encryption, voice/video calls, multi-device message sync, chat media attachments, message search/export and background push delivery are not yet implemented. Browser notifications work while the community page is open; true background push needs a separate ESUTRADE OneSignal app or equivalent. Admin claim assignment and live production testing remain deployment tasks.

## Marketplace corrections and seller trust

- The public marketplace no longer seeds or displays fabricated sample products. It renders only records read from `marketplace/listings`; an empty database intentionally shows an empty state.
- The visible Google sign-in prompts have been removed from the marketplace landing page. When Firebase is configured, the page attempts Firebase anonymous authentication for a temporary browsing identity. No sign-in wall is shown. Anonymous authentication must be enabled in Firebase Console.
- Posting a real cloud listing still requires the Firebase Web App configuration, Firebase Authentication (anonymous provider), Realtime Database rules and Storage rules to be configured. If these are missing, the form explains that the post was not published rather than pretending it was saved online.
- New listings require a seller display name and a public meeting/pickup location. The form includes a Leaflet + OpenStreetMap picker, place search, map tap-to-pin and optional GPS selection. GPS is only requested when the seller taps the location button.
- Buyers see the seller's meeting point, a small map and a Google Maps directions link when coordinates are supplied.
- Listing images support up to five images, maximum 5 MB each.
- Seller feedback is one rating per Firebase identity per seller, stored under `marketplace/sellerRatings/{sellerUid}/{reviewerUid}`. It is community feedback, not proof of a completed or verified purchase. Anonymous identities can be recreated, so ratings should not be treated as verified-purchase reviews.
- The map provider and tile attribution are OpenStreetMap; the Google Maps URL is only used to hand off navigation. This follows the PDF's cost-conscious recommendation to use Leaflet/OpenStreetMap rather than paid Google Maps API map loads.
