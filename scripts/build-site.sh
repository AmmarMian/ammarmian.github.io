#!/bin/sh
# The whole of ammarmian.fr in dist/: the tower of site/ at the root, and the earlier 3D tower of src/ under /old/.
set -e
BASE="${SITE_BASE:-/}"
rm -rf dist
npx tsc -b
SITE_BASE="${BASE}old/" npx vite build --outDir dist/old
cp -R public/eclipse public/legacy public/popills.html public/*.png public/favicon.ico public/site.webmanifest public/robots.txt public/CNAME dist/
(cd dist/old && rm -rf eclipse legacy popills.html robots.txt sitemap.xml CNAME 404.html)
cp -R site/engine site/fonts site/ostrelle site/journey site/sitemap.xml dist/
cp site/src/404.html dist/404.html
# the papers as HAL gave them to "npm run hal"
HAL_JSON="$PWD/src/data/hal-snapshot.json" SITE_OUT="$PWD/dist" python3 site/src/build.py
