# Hemankumar C — Portfolio

One-page portfolio for Hemankumar C, an AI and data science engineer in Chennai. Built with Vite, React 19, TypeScript (strict), Tailwind CSS 4, Motion (`motion/react`), Three.js / React Three Fiber 9 (lazy-loaded for the 3D point cloud), Lucide icons, and self-hosted Anybody Variable + Instrument Sans Variable fonts.

## Features

- **Hero & EyeDive**: Cobalt hero with cursor-tracking eyes and random blinking using a native decoded portrait plus two isolated eye SVG overlays. Scrolling dives smoothly through the right iris into pupil black, and Contact runs the dive in reverse.
- **Intro & Raw Feed**: Scroll-driven word reveal and dual counter-scrolling rows of sample tourism reviews aligned sub-pixel across a centered amber lens.
- **How I work**: Five-stage 3D point cloud (14,000 points from `points.bin`) transforming from an ellipsoid cloud to a grid, four colour clusters, a blurred head, and Hemankumar's face with bounded pointer tracking. Falls back cleanly on reduced motion or missing WebGL.
- **Interactive Work Demos**:
  - **TruthLens AI**: Live review authenticity scorer with highlighted words.
  - **OpsMind AI**: Multi-agent ticket router with draft approval flow.
  - **Smart Tourism**: Log-scale canvas strip plot over 1,000 sample rows from `tourism.json`.
  - **AlloyNext**: Honest whole-term job-post skill matcher.
- **Record & Contact**: Clean two-column experience/education/practice table, resume PDF download, and one-click email copy with double-blink feedback.

## Scripts

```bash
npm install     # install dependencies
npm run dev     # start local dev server
npm test        # run unit tests (node:test)
npm run build   # type-check and build dist/
npm run preview # preview production build locally
```

## Deploy to Vercel

1. Import `https://github.com/Hemankumar2501/Portfolio` in Vercel.
2. Vercel detects Vite via `vercel.json` (`npm run build`, output directory `dist`).
3. Leave `VITE_BASE` unset so assets resolve from `/`. (For a subpath deployment like GitHub Pages, set `VITE_BASE=/my-portfolio/`.)
