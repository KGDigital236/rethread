# ReThread

A static website concept for **ReThread** — a County Kildare initiative that collects,
upcycles and redistributes textiles, run from one community hub in Newbridge.

*Kildare's clothes, given a second life.*

## Structure
The site is **11 separate pages**, one per section, in presentation order. A top bar, a
progress bar ("Section N of 11"), small arrows beside each title, large Previous/Next cards
at the foot of every page, and the left/right keyboard arrows all move between them.

1. `index.html` — Welcome (hero, mission, vision)
2. `problem.html` — The problem (textile-waste figures)
3. `how-it-works.html` — How it works (four steps + the Newbridge hub)
4. `bins.html` — Find a bin (Kildare map + location list)
5. `trace.html` — Trace a donation (from your bin to a finished piece)
6. `diy.html` — DIY at home (six tutorials + filter)
7. `gallery.html` — Upcycle gallery (eight Kildare makers)
8. `impact.html` — Our impact (projected first-year figures)
9. `rollout.html` — Rollout plan (three Kildare phases)
10. `app.html` — Get the app (concept mockup)
11. `join.html` — Get involved (partners + volunteer sign-up)

Every page is marked `noindex, nofollow`. All people, makers, shops and figures are
fictional or projected targets, not recorded results.

## Run it
A plain static site — no build step. Open `index.html` directly, or serve the folder:

```
python -m http.server 8099
```

Then visit <http://127.0.0.1:8099>.

## Shared files
- `styles.css` — card layout, palette, stitching motif, fabric textures, responsive rules
- `nav.js` — the one ordered page list that drives the header, progress bar and page nav
- `app.js` — map, donation tracker, filters, forms, counters, gallery, keyboard shortcuts
- `data.js` — all editable content (Kildare towns, bins, the hub, tutorials, gallery, stats)
- `og.png` — link-preview image

## External resources
- Google Fonts (Fraunces, Inter)
- Leaflet 1.9.4 from cdnjs, with OpenStreetMap map tiles (© OpenStreetMap contributors),
  styled light-grey in CSS for a calm Positron-like look (CARTO's free tiles now require an API key)

If the map or tiles can't load, the map area shows a fallback message and every other
section — including the location list — still works offline.
