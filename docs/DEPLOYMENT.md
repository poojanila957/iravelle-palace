# Deployment

Live at https://iravelle-palace.onrender.com (Render static site `iravelle-palace`, free plan), published 2026-12-24.

- Source: branch `build`. A push redeploys automatically.
- Build: `npm ci && npm run build`; publish `dist`; `NODE_VERSION=22.24.0`.
- Anyone with the link can open it. `noindex` and `robots.txt` ask search engines not to list it, and the footer says the property is fictional.
- Roll back: Render dashboard > the service > Events > roll back to an earlier deploy.
- Take offline: suspend or delete the service in the Render dashboard.

## Still to check by hand
Real Android phone and iPhone, Safari, Firefox; touch drag in the tour; film playback with sound.
