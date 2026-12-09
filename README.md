# ReThread

A static website concept for **ReThread** — a County Kildare initiative that collects,
upcycles and redistributes textiles, run from one community hub in Maynooth.

*Kildare's clothes, given a second life.*

## Structure
The site is **11 separate pages**, one per section, in presentation order. A top bar, a
progress bar ("Section N of 11"), small arrows beside each title, large Previous/Next cards
at the foot of every page, and the left/right keyboard arrows all move between them.

1. `index.html` — Welcome (hero, mission, vision)
2. `problem.html` — The problem (textile-waste figures)
3. `how-it-works.html` — How it works (four steps + the Maynooth hub)
4. `bins.html` — Find a bin (Maynooth map: hub, charity shops, ReThread drop-off boxes)
5. `trace.html` — Trace a donation (from your bin to a finished piece)
6. `diy.html` — DIY at home (six tutorials + filter)
7. `gallery.html` — Upcycle gallery (owner-uploaded photos first, then eight sample makers)
8. `impact.html` — Our impact (projected first-year figures)
9. `rollout.html` — Rollout plan (three Kildare phases)
10. `app.html` — Get the app (concept mockup)
11. `join.html` — Get involved (partners + volunteer sign-up)

Every page is marked `noindex, nofollow`. All people, makers, shops and figures are
fictional or projected targets, not recorded results.

Plus one unlisted page, `upload.html` (Manage gallery), reached from the small **Manage**
link in every page footer. It is not part of the 11-page running order.

## Adding photos to the gallery
Live page: <https://kgdigital236.github.io/rethread/upload.html>

1. Open the page (or click **Manage** at the bottom of any page) and sign in with your
   email and password.
2. Drag photos onto the box, or click **Choose photos**. Works from a Mac (Safari, Chrome),
   iPhone and Android. JPEG, PNG and HEIC are fine, up to 15 MB each; every photo is
   resized to 1600 px and saved as JPEG before it uploads.
3. Fill in **Title** (required), **Maker**, **Made from** and **Description**, then click
   **Upload** on each photo.
4. Under **In the gallery**: edit text and click **Save changes**, use **↑ Up / ↓ Down** to
   reorder, or **Delete** (asks "Are you sure?" first; removes the photo for good).
5. **Change your password** is at the bottom of the page. Click **Sign out** when done.

Uploaded photos appear at the front of `gallery.html`, before the sample projects.

### How it works / admin
- Storage, database and login are a free **Supabase** project (`rethread`, West EU / Ireland).
  The URL and publishable key live in `config.js`. That key is safe in the browser:
  row level security lets anyone *read*, but only signed-in users can add, edit or delete.
- Public sign-ups are **off**. To give someone access, in the Supabase dashboard go to
  Authentication → Users → Add user → Create new user (tick *Auto confirm user*) with a
  temporary password; they can change it on the Manage page. Forgotten password: set a new
  one for them the same way (Supabase's built-in email can't send resets to outside addresses).
- Never put the Supabase **secret / service_role** key in this site.
- Table `public.uploads`: `id, created_at, image_path, title, maker, made_from,
  description, page ('gallery'), sort_order`. Bucket: `uploads` (public read, JPEG, 5 MB max).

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
- `config.js` — Supabase URL + publishable key for gallery uploads
- `upload.js` — the Manage gallery page (sign in, resize, upload, edit, reorder, delete)
- `og.png` — link-preview image

## External resources
- Google Fonts (Fraunces, Inter)
- Supabase (database, file storage, login) and supabase-js 2.120.0 from jsDelivr, pinned
  with an integrity hash; heic2any 0.0.4 loads only if a browser can't read a HEIC photo
- Leaflet 1.9.4 from cdnjs, with OpenStreetMap map tiles (© OpenStreetMap contributors),
  styled light-grey in CSS for a calm Positron-like look (CARTO's free tiles now require an API key)

If the map or tiles can't load, the map area shows a fallback message and every other
section — including the location list — still works offline.
