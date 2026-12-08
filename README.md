# ReThread

A single-page static website concept for **ReThread** — a nationwide Irish initiative
that collects, upcycles and redistributes textiles across all 26 counties.

> **Student project for a college assignment. Not a real organisation.**

## Run it
It's a plain static site — no build step. Either open `index.html` directly, or serve the folder:

```
python -m http.server 8099
```

Then visit <http://127.0.0.1:8099>.

## Files
- `index.html` — page structure and meta tags
- `styles.css` — palette, stitching motif, fabric textures, responsive layout
- `app.js` — map, donation tracker, filters, forms, counters, keyboard shortcuts
- `data.js` — all editable content (counties, bins, hubs, tutorials, gallery, stats)
- `og.svg` — link-preview image

## External resources
- Google Fonts (Fraunces, Inter)
- Leaflet 1.9.4 from cdnjs, with CARTO Positron map tiles (© OpenStreetMap, © CARTO)

If the map or tiles can't load, the map area shows a fallback message and every other
section — including the location list — still works offline.
