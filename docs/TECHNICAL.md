# Technical notes

## Stack
Astro (static output), React, Tailwind CSS. No server, database or third-party requests.

## Where things are
- `src/content/site.ts`: brand, rooms and page copy
- `src/tour/places.ts`: the 16 places, map positions, links and descriptions
- `src/tour/Tour.tsx`: the 360-degree look-around tour (WebGL2, with a flat-image fallback)
- `src/assets/photos/`: stills used across the pages
- `public/pano/`: one wide picture per place for the tour
- `public/film/`: the homepage film (1080p, 720p for small screens, poster)

## Commands
`npm ci`, `npm run dev`, `npm run build`, `npm run check`

## Limits
- Each tour view is a generated wide picture, not a true spherical photograph: straight lines curve a little as you turn, and details can differ from the stills.
- The enquiry form sends and stores nothing.
