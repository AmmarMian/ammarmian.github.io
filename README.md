# ammarmian.fr

- `site/`: the website, a pixel tower on a travelling island. Words in `site/src/content.py`, pages in `site/src/*.html`, engine and pictures in `site/engine/`, the rowing game in `site/ostrelle/`. No dependencies.
- `src/`, `tools/`, `vite.config.ts`: the earlier 3D tower, kept online at `/old/`.
- `npm run hal` refreshes the papers from HAL (every Monday in the deploy), `npm run build` writes everything to `dist/`.
- To work on `site/` alone: `python3 site/src/build.py`, then `python3 -m http.server -d site`.
