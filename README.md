# ESUTRADE

A mobile-first ESUT student marketplace for buying, selling and advertising student-owned businesses.

## Current foundation
- Green/white responsive marketplace shell
- Product/service category navigation, search and sorting
- Listing creation UI and seller contact flow
- Firebase Realtime Database adapter with local demo fallback
- PWA manifest and starter service worker
- ESUT-inspired temporary crest mark at `assets/esut-mark.svg`

## Firebase setup
The project is configured to use the supplied Realtime Database:
`https://passcode-3de5f-default-rtdb.firebaseio.com`

Before cloud authentication and live sync can work, replace the placeholder values in `firebase-config.js` with the Web App configuration from Firebase Console and enable the chosen sign-in provider. Do not put service-account credentials or private API secrets in browser code.

Initial RTDB paths:
- `marketplace/listings/{listingId}`
- `marketplace/businesses/{businessId}`
- `users/{uid}/profile`
- `users/{uid}/saved/{listingId}`
- `marketplace/reports/{reportId}`

**Security:** Configure Firebase Authentication and restrictive Realtime Database Security Rules before public launch. Never use open read/write rules. Client-side validation is not a substitute for database rules.

## Important
This is an independent student marketplace concept, not an official ESUT university service. The included crest is a temporary ESUT-inspired mark; replace it with an approved official university logo asset before public launch.

## Next build stages
1. Firebase config, authentication and student profile/verification.
2. Full marketplace listing moderation, saved items, seller profiles and business pages.
3. Buyer/seller messaging, reporting and trust/safety tools.
4. The wider modules in the supplied ESUT Campus Super-App blueprint, phased separately.
