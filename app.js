/* ============================================================================
   app.js — page behaviour for the ReThread deck (County Kildare).
   One file, shared by every page. Each render runs only if its container is on
   the current page, so index.html, bins.html, impact.html etc. all include this
   file and each gets just the parts it needs. Only the map (Leaflet + tiles)
   touches the network; if it fails the map shows a fallback and the location
   list still works.
   ============================================================================ */
(function () {
  "use strict";

  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ==========================================================================
     SHARED FABRIC PATTERNS — one hidden <svg> of <pattern> defs, referenced by
     every inline SVG via fill="url(#fab-denim)" etc.
     ========================================================================== */
  function injectFabricDefs() {
    if ($("#rt-fabric-defs")) return;
    const svg = el(`
      <svg id="rt-fabric-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
        <pattern id="fab-denim" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="10" height="10" fill="#2b3a5c"/><line x1="0" y1="0" x2="0" y2="10" stroke="#3b4d72" stroke-width="2"/><line x1="5" y1="0" x2="5" y2="10" stroke="#223250" stroke-width="1"/>
        </pattern>
        <pattern id="fab-gingham" width="24" height="24" patternUnits="userSpaceOnUse">
          <rect width="24" height="24" fill="#f6f1e7"/><rect width="12" height="24" fill="#e7a7a2"/><rect width="24" height="12" fill="#e7a7a2" opacity="0.6"/><rect width="12" height="12" fill="#d6453d" opacity="0.7"/>
        </pattern>
        <pattern id="fab-corduroy" width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill="#b4703a"/><rect width="3" height="8" fill="#8f5526"/><rect x="5" width="2" height="8" fill="#c98a52"/>
        </pattern>
        <pattern id="fab-wool" width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="14" height="14" fill="#8FA98F"/><path d="M0 7 q3.5 -5 7 0 q3.5 5 7 0" fill="none" stroke="#6e8a70" stroke-width="1.5"/><path d="M0 0 q3.5 -5 7 0 q3.5 5 7 0" fill="none" stroke="#a6bfa6" stroke-width="1.2"/>
        </pattern>
      </defs></svg>`);
    document.body.appendChild(svg);
  }
  const PAT = { denim:"url(#fab-denim)", gingham:"url(#fab-gingham)", corduroy:"url(#fab-corduroy)", wool:"url(#fab-wool)" };

  /* ==========================================================================
     ICONS (process steps)
     ========================================================================== */
  const ICONS = {
    collect: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16l-1.5 11a2 2 0 0 1-2 1.8H7.5a2 2 0 0 1-2-1.8z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/></svg>`,
    sort: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 12h10M4 17h6"/><circle cx="18" cy="16" r="3"/></svg>`,
    upcycle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 3 9 6M12 3l3 3"/><path d="M5 12a7 7 0 0 0 12 5"/><path d="M19 12A7 7 0 0 0 7 7"/></svg>`,
    redistribute: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="3"/><path d="M5 21v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1"/></svg>`
  };

  /* ==========================================================================
     HERO — fabric patchwork illustration with a drawn-on-scroll stitch line.
     ========================================================================== */
  const IRELAND_PATH = "M150 22 C178 18 196 30 208 44 C224 40 244 48 246 66 C262 70 276 86 270 104 C286 120 292 150 276 168 C290 188 286 214 268 224 C280 248 268 276 246 282 C250 312 232 338 206 342 C208 372 188 402 160 410 C150 440 120 452 102 436 C86 452 58 446 58 420 C40 416 30 394 42 376 C24 364 20 334 40 320 C26 300 30 268 52 260 C40 236 52 206 76 202 C66 176 80 146 106 144 C100 116 118 86 146 86 C140 60 150 36 150 22 Z";

  function renderHero() {
    const patches = [
      { x:40,y:40,w:150,h:150,p:"gingham",r:-6 }, { x:150,y:30,w:160,h:150,p:"denim",r:5 },
      { x:20,y:170,w:150,h:150,p:"corduroy",r:4 }, { x:150,y:160,w:160,h:160,p:"wool",r:-5 },
      { x:40,y:300,w:150,h:150,p:"denim",r:6 }, { x:150,y:300,w:160,h:150,p:"gingham",r:-4 }
    ].map(pt => `<rect x="${pt.x}" y="${pt.y}" width="${pt.w}" height="${pt.h}" fill="${PAT[pt.p]}" transform="rotate(${pt.r} ${pt.x+pt.w/2} ${pt.y+pt.h/2})"/>`).join("");

    // A single wandering red stitch line (decorative) with one hub dot.
    const stitch = "M150 86 C120 150 230 180 180 250 C140 300 210 330 170 360";
    const svg = el(`
      <svg viewBox="0 0 360 480" role="img" aria-label="A fabric patchwork, stitched together">
        <defs><clipPath id="ie-clip"><path d="${IRELAND_PATH}"/></clipPath></defs>
        <g clip-path="url(#ie-clip)">${patches}</g>
        <path d="${IRELAND_PATH}" fill="none" stroke="#1F2A44" stroke-width="3"/>
        <path id="hero-stitch" class="stitch-draw" d="${stitch}" fill="none" stroke="#D6453D" stroke-width="2.5" stroke-dasharray="8 6" stroke-linecap="round"/>
        <circle cx="180" cy="250" r="7" fill="#F3EEE4" stroke="#D6453D" stroke-width="3"/>
      </svg>`);
    $("#hero-art").appendChild(svg);

    if (!reduceMotion) {
      const path = $("#hero-stitch", svg);
      const len = path.getTotalLength();
      path.style.setProperty("--len", len);
      const onScroll = () => {
        const rect = $("#hero-art").getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)));
        path.style.strokeDashoffset = (len * (1 - progress)).toFixed(1);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }
  }

  /* ==========================================================================
     SIMPLE RENDERERS
     ========================================================================== */
  function renderProblem() {
    $("#problem-stats").append(...PROBLEM_STATS.map(s => el(`
      <div class="stat-card">
        <div class="stat-card__figure">${esc(s.figure)}</div>
        <div class="stat-card__label">${esc(s.label)}</div>
        <p class="stat-card__source">Source: ${esc(s.source)}</p>
      </div>`)));
  }

  function renderProcess() {
    $("#process-steps").append(...PROCESS.map((p, i) => el(`
      <div class="process__step">
        <div class="process__icon">${ICONS[p.icon]}</div>
        <div class="process__num">STEP ${i + 1}</div>
        <h3>${esc(p.title)}</h3>
        <p>${p.lines.map(esc).join("<br>")}</p>
      </div>`)));
  }

  function renderHub() {
    $("#hub-card").innerHTML = `
      <div class="hub-card__top"><h3>${esc(HUB.name)}</h3><span class="hub-card__prov">${esc(HUB.town)}</span></div>
      <p class="hub-card__makers">${HUB.makers} <span>on the team</span></p>
      <p class="hub-card__desc">${esc(HUB.description)}</p>
      <h4 class="hub-card__who">Who works here</h4>
      <ul class="hub-card__roles">${HUB.roles.map(r => `<li>${esc(r)}</li>`).join("")}</ul>`;
  }

  function renderRollout() {
    $("#rollout").append(...ROLLOUT.map(r => el(`
      <div class="rollout-card ${r.current ? "rollout-card--current" : ""}">
        ${r.current ? '<span class="rollout-card__badge">Current phase</span>' : ""}
        <h3>${esc(r.phase)}</h3>
        <p>${esc(r.body)}</p>
        <ul>${r.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
      </div>`)));
  }

  function renderPartners() {
    $("#partners").append(...PARTNERS.map(p => el(`<div class="partner-badge">${esc(p)}</div>`)));
  }

  /* ==========================================================================
     DIY
     ========================================================================== */
  function renderDIY() {
    const grid = $("#diy-grid");
    const diffs = ["All", ...Array.from(new Set(TUTORIALS.map(t => t.difficulty)))];
    const filterBar = $("#diy-filter");
    filterBar.append(...diffs.map((d, i) => {
      const chip = el(`<button class="chip" type="button" aria-pressed="${i === 0}">${esc(d)}</button>`);
      chip.addEventListener("click", () => {
        $$(".chip", filterBar).forEach(c => c.setAttribute("aria-pressed", "false"));
        chip.setAttribute("aria-pressed", "true");
        $$(".diy-card", grid).forEach(card => { card.style.display = (d === "All" || card.dataset.diff === d) ? "" : "none"; });
      });
      return chip;
    }));
    grid.append(...TUTORIALS.map(t => {
      const card = el(`
        <div class="diy-card" data-diff="${esc(t.difficulty)}">
          <h3>${esc(t.title)}</h3>
          <div class="diy-card__meta"><span class="diy-tag diy-tag--diff">${esc(t.difficulty)}</span><span class="diy-tag">${esc(t.time)}</span></div>
          <div class="diy-card__materials"><strong>You need:</strong> ${t.materials.map(esc).join(", ")}</div>
          <button class="diy-card__toggle" type="button" aria-expanded="false">Show steps</button>
          <ol class="diy-card__steps">${t.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
        </div>`);
      const btn = $(".diy-card__toggle", card);
      btn.addEventListener("click", () => {
        const open = card.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(open));
        btn.textContent = open ? "Hide steps" : "Show steps";
      });
      return card;
    }));
  }

  /* ==========================================================================
     GALLERY
     ========================================================================== */
  function garmentSVG(shape, patterns) {
    const f = (n) => PAT[patterns[n % patterns.length]];
    const shapes = {
      bag: `<path d="M60 70 h80 l16 100 a20 20 0 0 1 -20 22 h-72 a20 20 0 0 1 -20 -22 z" fill="${f(0)}" stroke="#F3EEE4" stroke-width="3"/><path d="M74 70 a26 22 0 0 1 52 0" fill="none" stroke="#F3EEE4" stroke-width="5"/><rect x="60" y="120" width="96" height="26" fill="${f(1)}" opacity="0.9"/>`,
      cushion: `<rect x="48" y="56" width="104" height="104" rx="14" fill="${f(0)}" stroke="#F3EEE4" stroke-width="3"/><rect x="48" y="56" width="104" height="104" rx="14" fill="none" stroke="#F3EEE4" stroke-width="2" stroke-dasharray="6 5"/><rect x="92" y="56" width="16" height="104" fill="${f(1)}" opacity="0.85"/>`,
      jacket: `<path d="M70 60 l30 -10 60 0 30 10 -14 30 -16 -6 0 90 -64 0 0 -90 -16 6 z" fill="${f(0)}" stroke="#F3EEE4" stroke-width="3"/><path d="M100 50 l14 24 14 -24" fill="${f(1)}" stroke="#F3EEE4" stroke-width="2"/><line x1="114" y1="74" x2="114" y2="164" stroke="#F3EEE4" stroke-width="2" stroke-dasharray="5 5"/>`,
      skirt: `<path d="M80 60 h60 l34 110 -128 0 z" fill="${f(0)}" stroke="#F3EEE4" stroke-width="3"/><rect x="80" y="56" width="60" height="16" rx="6" fill="${f(1)}"/>`,
      dress: `<path d="M86 56 l20 -8 28 0 20 8 -10 30 0 10 18 80 -84 0 18 -80 0 -10 z" fill="${f(0)}" stroke="#F3EEE4" stroke-width="3"/><line x1="114" y1="96" x2="114" y2="186" stroke="#F3EEE4" stroke-width="2" stroke-dasharray="5 5"/>`,
      apron: `<path d="M94 56 h32 v14 l20 10 0 94 -72 0 0 -94 20 -10 z" fill="${f(0)}" stroke="#F3EEE4" stroke-width="3"/><rect x="92" y="120" width="56" height="36" fill="${f(1)}" opacity="0.9" stroke="#F3EEE4" stroke-width="2"/>`
    };
    if (shape === "quilt") {
      let sq = "";
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) sq += `<rect x="${48 + c*27}" y="${56 + r*27}" width="25" height="25" fill="${f(r*4 + c)}" stroke="#F3EEE4" stroke-width="2"/>`;
      return `<svg viewBox="0 0 200 220" aria-hidden="true">${sq}</svg>`;
    }
    return `<svg viewBox="0 0 200 220" aria-hidden="true">${shapes[shape] || shapes.bag}</svg>`;
  }

  function renderGallery() {
    const scroller = $("#gallery-scroller");
    scroller.append(...GALLERY.map((g) => {
      const card = el(`
        <article class="gallery-card" tabindex="0" role="button" aria-label="${esc(g.title)} by ${esc(g.maker)}, open details">
          <div class="gallery-card__art">${garmentSVG(g.shape, g.patterns)}</div>
          <div class="gallery-card__body"><h3>${esc(g.title)}</h3><div class="gallery-card__maker">${esc(g.maker)} · ${esc(g.region)}</div><div class="gallery-card__made">Made from ${esc(g.madeFrom)}</div></div>
        </article>`);
      const open = () => openGalleryModal(g);
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
      return card;
    }));
    loadUploadedCards(scroller);
    const step = () => (scroller.querySelector(".gallery-card")?.offsetWidth || 300) + 22;
    $("#gallery-prev").addEventListener("click", () => scroller.scrollBy({ left: -step(), behavior: "smooth" }));
    $("#gallery-next").addEventListener("click", () => scroller.scrollBy({ left:  step(), behavior: "smooth" }));
    scroller.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); scroller.scrollBy({ left:  step(), behavior: "smooth" }); }
      if (e.key === "ArrowLeft")  { e.preventDefault(); scroller.scrollBy({ left: -step(), behavior: "smooth" }); }
    });
  }

  /* Owner-uploaded photos from Supabase (see upload.html). They go in front of
     the sample SVG projects. Any failure is silent: the samples still show. */
  async function loadUploadedCards(scroller) {
    const cfg = window.RETHREAD_SUPABASE;
    if (!cfg || !cfg.url || !cfg.key || !window.fetch) return;
    try {
      const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
      const res = await fetch(`${cfg.url}/rest/v1/${cfg.table}?select=id,image_path,title,maker,made_from,description&page=eq.gallery&order=sort_order.asc,created_at.asc`,
        { headers: { apikey: cfg.key, Accept: "application/json" }, signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) return;
      const rows = await res.json();
      if (!Array.isArray(rows) || !rows.length) return;
      const src = (p) => `${cfg.url}/storage/v1/object/public/${cfg.bucket}/${String(p).split("/").map(encodeURIComponent).join("/")}`;
      const cards = rows.filter(r => r && r.image_path).map((r) => {
        const g = { photo: src(r.image_path), title: r.title || "Untitled", maker: r.maker || "", madeFrom: r.made_from || "", description: r.description || "" };
        const label = g.maker ? `${g.title} by ${g.maker}` : g.title;
        const card = el(`
          <article class="gallery-card gallery-card--photo" tabindex="0" role="button" aria-label="${esc(label)}, open details">
            <div class="gallery-card__art gallery-card__art--photo"><img src="${esc(g.photo)}" alt="${esc(g.title)}" width="300" height="200" loading="lazy" decoding="async"></div>
            <div class="gallery-card__body"><h3>${esc(g.title)}</h3>${g.maker ? `<div class="gallery-card__maker">${esc(g.maker)}</div>` : ""}${g.madeFrom ? `<div class="gallery-card__made">Made from ${esc(g.madeFrom)}</div>` : ""}</div>
          </article>`);
        const open = () => openGalleryModal(g);
        card.addEventListener("click", open);
        card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
        return card;
      });
      scroller.prepend(...cards);
      scroller.scrollLeft = 0;
    } catch (_) { /* offline, blocked or timed out: keep the samples only */ }
  }

  function openGalleryModal(g) {
    if (g.photo) return openPhotoModal(g);
    const overlay = el(`
      <div class="modal-overlay" role="dialog" aria-modal="true" aria-label="${esc(g.title)}">
        <div class="modal" style="position:relative">
          <button class="modal__close" type="button" aria-label="Close">×</button>
          <div class="modal__art">${garmentSVG(g.shape, g.patterns)}</div>
          <div class="modal__body">
            <h3>${esc(g.title)}</h3>
            <div class="gallery-card__maker">${esc(g.maker)} · ${esc(g.region)}</div>
            <p style="margin-top:.6rem"><strong>Materials:</strong> ${esc(g.materials)}<br><strong>Made from:</strong> ${esc(g.madeFrom)}</p>
            <div class="modal__ba"><h4>Before</h4><p>${esc(g.before)}</p><h4>After</h4><p>${esc(g.after)}</p></div>
          </div>
        </div>
      </div>`);
    const close = () => { overlay.remove(); document.removeEventListener("keydown", onKey); };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
    $(".modal__close", overlay).addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    document.body.appendChild(overlay);
    $(".modal__close", overlay).focus();
  }

  function openPhotoModal(g) {
    const overlay = el(`
      <div class="modal-overlay" role="dialog" aria-modal="true" aria-label="${esc(g.title)}">
        <div class="modal" style="position:relative">
          <button class="modal__close" type="button" aria-label="Close">×</button>
          <div class="modal__art modal__art--photo"><img src="${esc(g.photo)}" alt="${esc(g.title)}" width="560" height="420"></div>
          <div class="modal__body">
            <h3>${esc(g.title)}</h3>
            ${g.maker ? `<div class="gallery-card__maker">${esc(g.maker)}</div>` : ""}
            ${g.madeFrom ? `<p style="margin-top:.6rem"><strong>Made from:</strong> ${esc(g.madeFrom)}</p>` : ""}
            ${g.description ? `<p class="modal__desc">${esc(g.description)}</p>` : ""}
          </div>
        </div>
      </div>`);
    const close = () => { overlay.remove(); document.removeEventListener("keydown", onKey); };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
    $(".modal__close", overlay).addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    document.body.appendChild(overlay);
    $(".modal__close", overlay).focus();
  }

  /* ==========================================================================
     IMPACT
     ========================================================================== */
  function renderImpact() {
    $("#counters").append(...IMPACT.counters.map(c => el(`
      <div class="counter"><div class="counter__num" data-target="${c.value}" data-suffix="${esc(c.suffix)}">0</div><div class="counter__label">${esc(c.label)}</div></div>`)));

    const maxKg = Math.max(...IMPACT.monthly.map(m => m.kg));
    $("#bar-chart").append(...IMPACT.monthly.map(m => el(`
      <div class="bar" data-h="${(m.kg / maxKg * 100).toFixed(1)}" style="height:0"><b>${(m.kg/1000).toFixed(1)}k</b><span>${esc(m.month)}</span></div>`)));

    const maxPerK = Math.max(...IMPACT.leaderboard.map(l => l.perK));
    $("#leaderboard").append(...IMPACT.leaderboard.map(l => el(`
      <div class="lb-row"><span>${esc(l.town)}</span><div class="lb-row__bar" data-w="${(l.perK / maxPerK * 100).toFixed(1)}" style="width:0"></div><span class="lb-row__val">${l.perK}</span></div>`)));

    const t = IMPACT.target;
    const pct = Math.min(100, (t.current / t.goal) * 100);
    $("#reuse-progress").append(el(`
      <div class="progress__track"><div class="progress__fill" data-w="${pct.toFixed(1)}">${t.current} ${esc(t.unit)}</div></div>
      <div class="progress__labels"><span>Now: ${t.current} ${esc(t.unit)}</span><span>Target: ${t.goal} ${esc(t.unit)} by ${esc(t.by)} (${esc(t.source)})</span></div>`));

    let done = false;
    const run = () => {
      if (done) return; done = true;
      $$("#bar-chart .bar").forEach(b => b.style.height = b.dataset.h + "%");
      $$(".lb-row__bar").forEach(b => b.style.width = b.dataset.w + "%");
      $$(".progress__fill").forEach(f => f.style.width = f.dataset.w + "%");
      $$(".counter__num").forEach(countUp);
    };
    const io = new IntersectionObserver((entries) => entries.forEach(e => { if (e.isIntersecting) { run(); io.disconnect(); } }), { threshold: 0.15 });
    io.observe($("#counters"));
  }

  function countUp(nodeEl) {
    const target = Number(nodeEl.dataset.target), suffix = nodeEl.dataset.suffix || "";
    if (reduceMotion) { nodeEl.textContent = target.toLocaleString("en-IE") + suffix; return; }
    const dur = 1400, start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur), eased = 1 - Math.pow(1 - p, 3);
      nodeEl.textContent = Math.round(target * eased).toLocaleString("en-IE") + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ==========================================================================
     APP PHONE MOCKUP
     ========================================================================== */
  function renderPhone() {
    $("#app-phone").appendChild(el(`
      <svg viewBox="0 0 300 600" role="img" aria-label="ReThread app home screen mockup">
        <rect x="10" y="10" width="280" height="580" rx="42" fill="#1F2A44"/>
        <rect x="22" y="22" width="256" height="556" rx="32" fill="#F3EEE4"/>
        <rect x="118" y="30" width="64" height="12" rx="6" fill="#1F2A44"/>
        <text x="40" y="78" font-family="Fraunces, serif" font-size="22" font-weight="700" fill="#1F2A44">ReThread</text>
        <circle cx="258" cy="70" r="12" fill="#8FA98F"/>
        <rect x="40" y="96" width="220" height="92" rx="16" fill="#1F2A44"/>
        <text x="56" y="124" font-family="Inter, sans-serif" font-size="12" fill="#8FA98F">NEAREST BIN</text>
        <text x="56" y="146" font-family="Inter, sans-serif" font-size="15" font-weight="700" fill="#F3EEE4">Maynooth Community Hub</text>
        <text x="56" y="168" font-family="Inter, sans-serif" font-size="12" fill="#cdd6ce">1.2 km · open until 6</text>
        <rect x="40" y="200" width="220" height="84" rx="16" fill="#fff" stroke="#E3D8C4"/>
        <text x="56" y="226" font-family="Inter, sans-serif" font-size="12" fill="#D6453D" font-weight="700">YOUR DONATIONS</text>
        <text x="56" y="252" font-family="Fraunces, serif" font-size="24" font-weight="700" fill="#1F2A44">14 items</text>
        <text x="56" y="272" font-family="Inter, sans-serif" font-size="12" fill="#5c6472">6.8 kg kept from landfill</text>
        <text x="40" y="312" font-family="Inter, sans-serif" font-size="12" font-weight="700" fill="#5c6472">TUTORIALS</text>
        <rect x="40" y="322" width="104" height="70" rx="14" fill="url(#fab-denim)"/><rect x="156" y="322" width="104" height="70" rx="14" fill="url(#fab-gingham)"/>
        <rect x="40" y="404" width="104" height="70" rx="14" fill="url(#fab-corduroy)"/><rect x="156" y="404" width="104" height="70" rx="14" fill="url(#fab-wool)"/>
        <rect x="22" y="520" width="256" height="58" fill="#1F2A44"/>
        <circle cx="70" cy="549" r="6" fill="#F4A261"/><circle cx="150" cy="549" r="6" fill="#8FA98F"/><circle cx="230" cy="549" r="6" fill="#8FA98F"/>
      </svg>`));
  }

  /* ==========================================================================
     MAP (bins page)
     ========================================================================== */
  const KILDARE_CENTER = [53.17, -6.74];
  const mapState = { town: "all", search: "", types: new Set(Object.keys(BIN_TYPES)), map: null, markers: {}, disp: {}, failed: false };

  function haversine(a, b) {
    const R = 6371, toRad = d => d * Math.PI / 180;
    const dLat = toRad(b[0]-a[0]), dLng = toRad(b[1]-a[1]);
    const s = Math.sin(dLat/2)**2 + Math.cos(toRad(a[0]))*Math.cos(toRad(b[0]))*Math.sin(dLng/2)**2;
    return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1-s));
  }

  const binEmoji = (b) => b.emoji || BIN_TYPES[b.type].emoji;
  function markerHTML(b) {
    const t = BIN_TYPES[b.type], hub = b.type === "hub";
    return `<div class="rt-pin ${hub ? "rt-pin--hub" : ""}" style="--ring:${t.color}"><div class="rt-pin__circle"><span class="emoji">${binEmoji(b)}</span></div><div class="rt-pin__point"></div></div>`;
  }
  function markerIcon(b) {
    const hub = b.type === "hub";
    return L.divIcon({ className: "", html: markerHTML(b), iconSize: hub ? [52,62] : [40,48], iconAnchor: hub ? [26,61] : [20,47], popupAnchor: hub ? [0,-54] : [0,-42] });
  }
  function spreadCoords() {
    const groups = {};
    BINS.forEach(b => { const k = b.coords[0].toFixed(4) + "," + b.coords[1].toFixed(4); (groups[k] = groups[k] || []).push(b); });
    const disp = {};
    Object.values(groups).forEach(g => {
      if (g.length === 1) { disp[g[0].id] = g[0].coords; return; }
      const r = 0.0006;
      g.forEach((b, i) => { const a = 2 * Math.PI * i / g.length; disp[b.id] = [b.coords[0] + r * Math.cos(a), b.coords[1] + r * Math.sin(a)]; });
    });
    return disp;
  }

  function initMapPage() {
    // Town dropdown.
    const sel = $("#town-select");
    const areas = [...new Set(BINS.map(b => b.town))].sort();
    sel.append(el(`<option value="all">All of Maynooth</option>`), ...areas.map(a => el(`<option value="${esc(a)}">${esc(a)}</option>`)));
    renderLegend(); renderTypeChips();

    if (typeof L === "undefined") { showMapFallback(); renderList(); wireMapControls(); return; }

    try {
      const map = L.map("leaflet-map", { scrollWheelZoom: false, zoomControl: true });
      mapState.map = map;
      mapState.disp = spreadCoords();
      map.fitBounds(L.latLngBounds(BINS.map(b => b.coords)), { padding: [36, 36] });

      let tilesOk = false, tileTimer;
      const layer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        subdomains: "abc", maxZoom: 19
      });
      layer.on("tileload", () => { tilesOk = true; clearTimeout(tileTimer); if (!$("#map-fallback").hidden) { $("#map-fallback").hidden = true; mapState.failed = false; } });
      layer.addTo(map);
      tileTimer = setTimeout(() => { if (!tilesOk) showMapFallback(); }, 8000);

      BINS.forEach(b => {
        const m = L.marker(mapState.disp[b.id] || b.coords, { icon: markerIcon(b), zIndexOffset: b.type === "hub" ? 1000 : 0, riseOnHover: true }).addTo(map);
        m.bindPopup(popupHTML(b));
        m.on("click", () => { setActiveMarker(b.id); highlightListItem(b.id, true); });
        mapState.markers[b.id] = m;
      });

      map.on("click", () => { clearListHighlight(); setActiveMarker(null); map.scrollWheelZoom.enable(); });
      map.on("focus", () => map.scrollWheelZoom.enable());

      const invalidate = () => map.invalidateSize();
      setTimeout(invalidate, 300); map.whenReady(() => setTimeout(invalidate, 400));
      let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(invalidate, 200); });
      new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) invalidate(); }), { threshold: 0.1 }).observe($("#leaflet-map"));

      setupTwoFingerPan(map);
    } catch (err) { showMapFallback(); }

    renderList(); wireMapControls();
  }

  function renderLegend() {
    $("#map-legend").append(...Object.entries(BIN_TYPES).map(([k, v]) => el(`<div class="map-legend__row"><span class="map-legend__emoji emoji">${v.emoji}</span>${esc(v.label)}</div>`)));
  }
  function renderTypeChips() {
    const bar = $("#type-chips");
    bar.append(...Object.entries(BIN_TYPES).map(([k, v]) => {
      const chip = el(`<button class="chip" type="button" aria-pressed="true" data-type="${k}"><span class="emoji">${v.emoji}</span>${esc(v.label)}</button>`);
      chip.addEventListener("click", () => {
        const on = chip.getAttribute("aria-pressed") === "true";
        chip.setAttribute("aria-pressed", String(!on));
        if (on) mapState.types.delete(k); else mapState.types.add(k);
        applyFilters();
      });
      return chip;
    }));
  }
  function filteredBins() {
    const term = mapState.search.trim().toLowerCase();
    return BINS.filter(b => mapState.types.has(b.type) && (mapState.town === "all" || b.town === mapState.town) && (term === "" || b.town.toLowerCase().includes(term) || b.name.toLowerCase().includes(term)));
  }
  function popupHTML(b) {
    const t = BIN_TYPES[b.type];
    const dir = `https://www.google.com/maps/dir/?api=1&destination=${b.coords[0]},${b.coords[1]}`;
    return `<div class="rt-popup__head"><span class="rt-popup__emoji emoji">${binEmoji(b)}</span><strong>${esc(b.name)}</strong></div><em>${esc(t.label)}</em><br>${esc(b.town)}, Maynooth<br>Open: ${esc(b.hours)}<br>Takes: ${esc(b.accepts)}<br><a class="rt-popup__dir" href="${dir}" target="_blank" rel="noopener">Get directions ↗</a>`;
  }
  function showMapFallback() { if (mapState.failed) return; mapState.failed = true; $("#map-fallback").hidden = false; }

  function renderList() {
    const bins = filteredBins(), list = $("#loc-list");
    list.innerHTML = "";
    $("#loc-count").textContent = `${bins.length} location${bins.length === 1 ? "" : "s"}` + (mapState.town !== "all" ? ` in ${mapState.town}` : "");
    list.append(...bins.map(b => {
      const item = el(`
        <li class="loc-item" data-id="${b.id}" tabindex="0" role="button">
          <div class="loc-item__name"><span class="loc-item__emoji emoji">${binEmoji(b)}</span>${esc(b.name)}</div>
          <div class="loc-item__meta">${esc(b.town)}, Maynooth · ${esc(b.hours)}</div>
          <div class="loc-item__meta">Takes: ${esc(b.accepts)}</div>
          <span class="loc-item__type" style="background:${BIN_TYPES[b.type].color}">${esc(BIN_TYPES[b.type].label)}</span>
        </li>`);
      const act = () => focusBin(b.id);
      item.addEventListener("click", act);
      item.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
      return item;
    }));
  }
  function focusBin(id) {
    const b = BINS.find(x => x.id === id);
    if (mapState.map && mapState.markers[id]) { mapState.map.flyTo(mapState.disp[id] || b.coords, 16, { duration: 0.8 }); mapState.markers[id].openPopup(); setActiveMarker(id); }
    highlightListItem(id, false);
  }
  function highlightListItem(id, scroll) {
    clearListHighlight();
    const item = $(`.loc-item[data-id="${id}"]`);
    if (item) { item.classList.add("active"); if (scroll) item.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  }
  function clearListHighlight() { $$(".loc-item.active").forEach(i => i.classList.remove("active")); }
  function setActiveMarker(id) {
    Object.entries(mapState.markers).forEach(([mid, m]) => {
      const n = m.getElement && m.getElement(), pin = n && n.querySelector(".rt-pin");
      if (pin) pin.classList.remove("rt-pin--active");
      const b = BINS.find(x => x.id === Number(mid));
      m.setZIndexOffset(b && b.type === "hub" ? 1000 : 0);
    });
    if (id == null) return;
    const m = mapState.markers[id], n = m && m.getElement && m.getElement(), pin = n && n.querySelector(".rt-pin");
    if (pin) pin.classList.add("rt-pin--active");
    if (m) m.setZIndexOffset(2000);
  }
  function applyFilters() {
    renderList();
    if (mapState.map) {
      const visible = new Set(filteredBins().map(b => b.id));
      Object.entries(mapState.markers).forEach(([id, m]) => {
        const on = visible.has(Number(id));
        if (on && !mapState.map.hasLayer(m)) m.addTo(mapState.map);
        if (!on && mapState.map.hasLayer(m)) mapState.map.removeLayer(m);
      });
    }
  }
  function fitKildare() {
    if (!mapState.map) return;
    mapState.map.invalidateSize();
    mapState.map.fitBounds(L.latLngBounds(BINS.map(b => b.coords)), { padding: [36, 36] });
  }
  function setupTwoFingerPan(map) {
    const touch = ("ontouchstart" in window) || navigator.maxTouchPoints > 0;
    if (!touch) return;
    const cont = map.getContainer(), wrap = $(".map-wrap");
    let hint = $(".map-hint");
    if (!hint) { hint = el('<div class="map-hint">Use two fingers to move the map</div>'); wrap.appendChild(hint); }
    let hideT;
    const showHint = () => { hint.classList.add("show"); clearTimeout(hideT); hideT = setTimeout(() => hint.classList.remove("show"), 1200); };
    map.dragging.disable();
    cont.addEventListener("touchstart", (e) => { if (e.touches.length >= 2) { map.dragging.enable(); hint.classList.remove("show"); } else map.dragging.disable(); }, { passive: true });
    cont.addEventListener("touchmove", (e) => { if (e.touches.length < 2) showHint(); }, { passive: true });
    cont.addEventListener("touchend", () => { if (map.dragging.enabled()) map.dragging.disable(); }, { passive: true });
  }
  function wireMapControls() {
    $("#town-select").addEventListener("change", (e) => {
      mapState.town = e.target.value; applyFilters();
      if (mapState.map && mapState.town !== "all") { const pts = BINS.filter(b => b.town === mapState.town).map(b => b.coords); if (pts.length) mapState.map.flyToBounds(L.latLngBounds(pts), { padding: [60, 60], maxZoom: 16, duration: 0.8 }); }
      else if (mapState.map) fitKildare();
    });
    $("#reset-view").addEventListener("click", () => {
      // LEARN: Reset clears every filter back to the full county view, not just the map zoom.
      mapState.town = "all"; mapState.search = "";
      mapState.types = new Set(Object.keys(BIN_TYPES));
      const sel = $("#town-select"); if (sel) sel.value = "all";
      const srch = $("#town-search"); if (srch) srch.value = "";
      $$("#type-chips .chip").forEach(c => c.setAttribute("aria-pressed", "true"));
      applyFilters();
      fitKildare();
    });
    $("#town-search").addEventListener("input", (e) => { mapState.search = e.target.value; applyFilters(); });
    $("#locate-btn").addEventListener("click", () => {
      const countEl = $("#loc-count");
      if (!navigator.geolocation) { countEl.textContent = "Location isn't available in this browser — use the area picker instead."; return; }
      countEl.textContent = "Finding your location…";
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const me = [pos.coords.latitude, pos.coords.longitude];
          const pool = filteredBins().length ? filteredBins() : BINS;
          let best = pool[0], bestD = Infinity;
          pool.forEach(b => { const d = haversine(me, b.coords); if (d < bestD) { bestD = d; best = b; } });
          focusBin(best.id);
          countEl.textContent = `Nearest to you: ${best.name}, ${best.town} (about ${bestD.toFixed(1)} km).`;
        },
        () => { countEl.textContent = "No location permission — no problem, use the area picker or search instead."; },
        { timeout: 8000 }
      );
    });
  }

  /* ==========================================================================
     TRACE A DONATION (Kildare towns, always via the Maynooth hub)
     ========================================================================== */
  function renderTrace() {
    const tc = $("#trace-town");
    tc.append(el(`<option value="" disabled selected>Choose a town</option>`), ...TOWNS.map(t => el(`<option value="${esc(t.name)}">${esc(t.name)}</option>`)));
    $("#trace-item").append(...TRACE_ITEMS.map(i => el(`<option value="${esc(i.id)}">${esc(i.label)}</option>`)));
    $("#trace-start").addEventListener("click", runTrace);
    drawTraceSteps(null);
  }
  function drawTraceSteps(active) {
    const steps = ["Dropped", "To the hub", "Sorted", "Cleaned", "Upcycled", "Redistributed"];
    const track = $("#trace-track");
    track.innerHTML = "";
    track.append(...steps.map((s, i) => el(`<div class="trace-step ${active !== null && i <= active ? "on" : ""}"><div class="trace-step__dot">${i + 1}</div><div class="trace-step__label">${esc(s)}</div></div>`)));
  }
  function runTrace() {
    const townName = $("#trace-town").value, itemId = $("#trace-item").value;
    if (!townName) { $("#trace-town").focus(); return; }
    const town = TOWNS.find(t => t.name === townName);
    const item = TRACE_ITEMS.find(i => i.id === itemId);
    const maker = TRACE_MAKERS[TOWNS.indexOf(town) % TRACE_MAKERS.length];
    const dist = haversine(town.coords, HUB.coords);
    const totalDist = (dist * 1.6 + 8).toFixed(0);
    const result = $("#trace-result"); result.hidden = true;
    let i = 0;
    const show = () => {
      drawTraceSteps(i);
      if (i < 5) { i++; if (reduceMotion) show(); else setTimeout(show, 500); }
      else {
        result.innerHTML = `
          <div class="trace__story">Your <strong>${esc(item.label.toLowerCase())}</strong> left a bin in <strong>${esc(town.name)}</strong>, travelled to the <strong>${esc(HUB.name)}</strong>, and was sorted and cleaned by the local team. <strong>${esc(maker)}</strong> turned it into <strong>${esc(item.newPiece)}</strong>, then it went back out into the community — donated or sold close to where it started.</div>
          <div class="trace__metrics"><div class="trace__metric"><b>${totalDist}</b><span>km travelled</span></div><div class="trace__metric"><b>${item.weight.toFixed(1)}</b><span>kg saved from landfill</span></div></div>`;
        result.hidden = false;
      }
    };
    show();
  }

  /* ==========================================================================
     VOLUNTEER FORM
     ========================================================================== */
  function initVolunteerForm() {
    $("#v-town").append(el(`<option value="" disabled selected>Choose a town</option>`), ...TOWNS.map(t => el(`<option value="${esc(t.name)}">${esc(t.name)}</option>`)));
    $("#volunteer-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const town = $("#v-town").value;
      if (!town) { $("#v-town").focus(); return; }
      const note = $("#volunteer-note");
      note.textContent = `Thanks for signing up. We'll be in touch about volunteering near ${town} — everything runs through the Maynooth hub. (Demo only; nothing was sent.)`;
      note.classList.add("show");
    });
  }

  /* ==========================================================================
     BOOT — run only the parts whose containers exist on this page.
     ========================================================================== */
  function init() {
    injectFabricDefs();
    if ($("#hero-art")) renderHero();
    if ($("#problem-stats")) renderProblem();
    if ($("#process-steps")) renderProcess();
    if ($("#hub-card")) renderHub();
    if ($("#leaflet-map")) initMapPage();
    if ($("#trace-track")) renderTrace();
    if ($("#diy-grid")) renderDIY();
    if ($("#gallery-scroller")) renderGallery();
    if ($("#counters")) renderImpact();
    if ($("#rollout")) renderRollout();
    if ($("#app-phone")) renderPhone();
    if ($("#partners")) renderPartners();
    if ($("#volunteer-form")) initVolunteerForm();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
