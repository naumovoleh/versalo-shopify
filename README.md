# Versalo
One-page Shopify translation demo. The five sample translations are local. Signup is client-side only. No account or payment is created. No personal data is sent to analytics.

[See the landing page](https://naumovoleh.github.io/versalo-shopify/)

## Development
Use Node 22, npm install and npm run dev. Edit Home.astro, Preview.astro, Benefits.astro or Signup.astro. Global styles live in style.css. app.js manages demo language, validation and dataLayer events. prepare.mjs generates the Astro route and copies static assets for dev and production.

## Build and test
Run npm run build and npm run preview. With Chrome installed run npm test -- http://localhost:4321/versalo-shopify/ in another terminal. Tests can also target the live URL or the standalone index.html snapshot.

The production URL is set in astro.config.mjs. Update site and base together before moving to a different host. The root index.html is a static fallback for branch-based hosting. Refresh it from dist/index.html when changing the source if using that option.
