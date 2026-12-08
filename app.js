/* ============================================================================
   app.js — all behaviour for the ReThread site.
   Reads the arrays in data.js and renders each section with template strings,
   wires up the map, the donation tracker, filters, forms, counters and the
   keyboard shortcuts. No framework, no build step. Only the map (Leaflet) and
   its tiles touch the network; if they fail, a fallback is shown and every
   other part of the page still works.
   ============================================================================ */
(function () {
  "use strict";

  /* Small DOM helpers. */
  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ==========================================================================
     SHARED FABRIC PATTERNS
     One hidden <svg> holds the fabric <pattern> defs so any inline SVG on the
     page can fill a shape with fill="url(#fab-denim)" etc.
     ========================================================================== */
  function injectFabricDefs() {
    const svg = el(`
      <svg width="0" height="0" style="position:absolute" aria-hidden="true">
        <defs>
          <pattern id="fab-denim" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="10" height="10" fill="#2b3a5c"/>
            <line x1="0" y1="0" x2="0" y2="10" stroke="#3b4d72" stroke-width="2"/>
            <line x1="5" y1="0" x2="5" y2="10" stroke="#223250" stroke-width="1"/>
          </pattern>
          <pattern id="fab-gingham" width="24" height="24" patternUnits="userSpaceOnUse">
            <rect width="24" height="24" fill="#f6f1e7"/>
            <rect width="12" height="24" fill="#e7a7a2"/>
            <rect width="24" height="12" fill="#e7a7a2" opacity="0.6"/>
            <rect width="12" height="12" fill="#d6453d" opacity="0.7"/>
          </pattern>
          <pattern id="fab-corduroy" width="8" height="8" patternUnits="userSpaceOnUse">
            <rect width="8" height="8" fill="#b4703a"/>
            <rect width="3" height="8" fill="#8f5526"/>
            <rect x="5" width="2" height="8" fill="#c98a52"/>
          </pattern>
          <pattern id="fab-wool" width="14" height="14" patternUnits="userSpaceOnUse">
            <rect width="14" height="14" fill="#8FA98F"/>
            <path d="M0 7 q3.5 -5 7 0 q3.5 5 7 0" fill="none" stroke="#6e8a70" stroke-width="1.5"/>
            <path d="M0 0 q3.5 -5 7 0 q3.5 5 7 0" fill="none" stroke="#a6bfa6" stroke-width="1.2"/>
          </pattern>
        </defs>
      </svg>`);
    document.body.appendChild(svg);
  }
  const PAT = { denim:"url(#fab-denim)", gingham:"url(#fab-gingham)", corduroy:"url(#fab-corduroy)", wool:"url(#fab-wool)" };

  /* ==========================================================================
     STATIC TEXT — pull names and lines from the single SITE constant.
     ========================================================================== */
  function fillSiteText() {
    document.title = `${SITE.name} — Every thread has a second life`;
    $(".banner__text").textContent = SITE.disclaimer;
    $(".nav__name").textContent = SITE.name;
    $(".hero__eyebrow").textContent = "Textile reuse, nationwide";
    $(".hero__title").textContent = SITE.name;
    $(".hero__tagline").textContent = SITE.tagline;
    $(".hero__active").textContent = SITE.activeLine;
    $(".hero__purpose").textContent = SITE.purpose;
    $(".footer__name").textContent = SITE.name;
    $(".footer__disclaimer").textContent = SITE.disclaimer;
  }

  /* ==========================================================================
     BANNER + NAV
     ========================================================================== */
  function initBanner() {
    const banner = $("#assignment-banner");
    if (localStorage.getItem("rt-banner-dismissed") === "1") banner.hidden = true;
    $(".banner__close").addEventListener("click", () => {
      banner.hidden = true;
      try { localStorage.setItem("rt-banner-dismissed", "1"); } catch (e) {}
    });
  }

  function initNav() {
    const nav = $("#nav");
    $(".nav__toggle").addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      $(".nav__toggle").setAttribute("aria-expanded", String(open));
    });
    // Close the mobile menu after tapping a link.
    $$(".nav__links a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));

    // Highlight the link for the section currently in view.
    const links = $$(".nav__links a");
    const byId = {};
    links.forEach(a => { byId[a.getAttribute("href").slice(1)] = a; });
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting && byId[e.target.id]) {
          links.forEach(l => l.classList.remove("active"));
          byId[e.target.id].classList.add("active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach(s => { if (byId[s.id]) obs.observe(s); });
  }

  /* ==========================================================================
     INLINE SVG ICONS (process steps) — simple line icons, no emoji.
     ========================================================================== */
  const ICONS = {
    collect: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16l-1.5 11a2 2 0 0 1-2 1.8H7.5a2 2 0 0 1-2-1.8z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/></svg>`,
    sort: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 12h10M4 17h6"/><circle cx="18" cy="16" r="3"/></svg>`,
    upcycle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 3 9 6M12 3l3 3"/><path d="M5 12a7 7 0 0 0 12 5"/><path d="M19 12A7 7 0 0 0 7 7"/></svg>`,
    redistribute: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="3"/><path d="M5 21v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1"/></svg>`
  };

  /* ==========================================================================
     HERO — stylised Ireland filled with a fabric patchwork + red stitch line.
     ========================================================================== */
  // A simplified Ireland outline (viewBox 0 0 360 480). Stylised, not survey-grade.
  const IRELAND_PATH = "M150 22 C178 18 196 30 208 44 C224 40 244 48 246 66 C262 70 276 86 270 104 C286 120 292 150 276 168 C290 188 286 214 268 224 C280 248 268 276 246 282 C250 312 232 338 206 342 C208 372 188 402 160 410 C150 440 120 452 102 436 C86 452 58 446 58 420 C40 416 30 394 42 376 C24 364 20 334 40 320 C26 300 30 268 52 260 C40 236 52 206 76 202 C66 176 80 146 106 144 C100 116 118 86 146 86 C140 60 150 36 150 22 Z";
  // Hub anchor points inside the viewBox, roughly matching geography.
  const HERO_HUBS = {
    Letterkenny: [120, 86], Dublin: [250, 230], Galway: [80, 250], Cork: [150, 360]
  };

  function renderHero() {
    const patches = [
      { x:40,  y:40,  w:150, h:150, p:"gingham", r:-6 },
      { x:150, y:30,  w:160, h:150, p:"denim",   r:5  },
      { x:20,  y:170, w:150, h:150, p:"corduroy",r:4  },
      { x:150, y:160, w:160, h:160, p:"wool",    r:-5 },
      { x:40,  y:300, w:150, h:150, p:"denim",   r:6  },
      { x:150, y:300, w:160, h:150, p:"gingham", r:-4 }
    ].map(pt => `<rect x="${pt.x}" y="${pt.y}" width="${pt.w}" height="${pt.h}" fill="${PAT[pt.p]}" transform="rotate(${pt.r} ${pt.x+pt.w/2} ${pt.y+pt.h/2})"/>`).join("");

    const hubDots = Object.values(HERO_HUBS).map(([x,y]) =>
      `<circle cx="${x}" cy="${y}" r="6" fill="#F3EEE4" stroke="#D6453D" stroke-width="3"/>`).join("");

    // Red stitch line connecting the four hubs.
    const h = HERO_HUBS;
    const stitch = `M${h.Letterkenny[0]} ${h.Letterkenny[1]} L${h.Galway[0]} ${h.Galway[1]} L${h.Cork[0]} ${h.Cork[1]} L${h.Dublin[0]} ${h.Dublin[1]} L${h.Letterkenny[0]} ${h.Letterkenny[1]}`;

    const svg = el(`
      <svg viewBox="0 0 360 480" role="img" aria-label="Map of Ireland as a fabric patchwork with the four regional hubs stitched together">
        <defs>
          <clipPath id="ie-clip"><path d="${IRELAND_PATH}"/></clipPath>
        </defs>
        <g clip-path="url(#ie-clip)">${patches}</g>
        <path d="${IRELAND_PATH}" fill="none" stroke="#1F2A44" stroke-width="3"/>
        <path id="hero-stitch" class="stitch-draw" d="${stitch}" fill="none" stroke="#D6453D" stroke-width="2.5" stroke-dasharray="8 6" stroke-linejoin="round"/>
        ${hubDots}
      </svg>`);
    $("#hero-art").appendChild(svg);

    // Draw-on-scroll for the stitch line.
    if (!reduceMotion) {
      const path = $("#hero-stitch", svg);
      const len = path.getTotalLength();
      path.style.setProperty("--len", len);
      const hero = $("#hero");
      const onScroll = () => {
        const rect = hero.getBoundingClientRect();
        // progress 0 while hero top at viewport top, 1 once scrolled one viewport past.
        const progress = Math.min(1, Math.max(0, (-rect.top + 120) / (rect.height * 0.8)));
        path.style.strokeDashoffset = (len * (1 - progress)).toFixed(1);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }
  }

  /* ==========================================================================
     SIMPLE SECTION RENDERERS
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

  function renderHubs() {
    $("#hub-grid").append(...HUBS.map(h => el(`
      <div class="hub-card">
        <div class="hub-card__top"><h3>${esc(h.name)}</h3><span class="hub-card__prov">${esc(h.province)}</span></div>
        <p class="hub-card__makers">${h.makers} <span>makers</span></p>
        <p class="hub-card__desc">${esc(h.description)}</p>
        <p class="hub-card__counties"><strong>Serves:</strong> ${h.counties.map(esc).join(", ")}</p>
      </div>`)));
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
     DIY TUTORIALS — cards that expand, filter by difficulty.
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
        $$(".diy-card", grid).forEach(card => {
          card.style.display = (d === "All" || card.dataset.diff === d) ? "" : "none";
        });
      });
      return chip;
    }));

    grid.append(...TUTORIALS.map(t => {
      const card = el(`
        <div class="diy-card" data-diff="${esc(t.difficulty)}">
          <h3>${esc(t.title)}</h3>
          <div class="diy-card__meta">
            <span class="diy-tag diy-tag--diff">${esc(t.difficulty)}</span>
            <span class="diy-tag">${esc(t.time)}</span>
          </div>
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
     GALLERY — garment SVGs with fabric fills, prev/next, arrow keys, modal.
     ========================================================================== */
  function garmentSVG(shape, patterns) {
    const f = (n) => PAT[patterns[n % patterns.length]];
    const shapes = {
      bag: `<path d="M60 70 h80 l16 100 a20 20 0 0 1 -20 22 h-72 a20 20 0 0 1 -20 -22 z" fill="${f(0)}" stroke="#F3EEE4" stroke-width="3"/>
            <path d="M74 70 a26 22 0 0 1 52 0" fill="none" stroke="#F3EEE4" stroke-width="5"/>
            <rect x="60" y="120" width="96" height="26" fill="${f(1)}" opacity="0.9"/>`,
      cushion: `<rect x="48" y="56" width="104" height="104" rx="14" fill="${f(0)}" stroke="#F3EEE4" stroke-width="3"/>
            <rect x="48" y="56" width="104" height="104" rx="14" fill="none" stroke="#F3EEE4" stroke-width="2" stroke-dasharray="6 5"/>
            <rect x="92" y="56" width="16" height="104" fill="${f(1)}" opacity="0.85"/>`,
      jacket: `<path d="M70 60 l30 -10 60 0 30 10 -14 30 -16 -6 0 90 -64 0 0 -90 -16 6 z" fill="${f(0)}" stroke="#F3EEE4" stroke-width="3"/>
            <path d="M100 50 l14 24 14 -24" fill="${f(1)}" stroke="#F3EEE4" stroke-width="2"/>
            <line x1="114" y1="74" x2="114" y2="164" stroke="#F3EEE4" stroke-width="2" stroke-dasharray="5 5"/>`,
      skirt: `<path d="M80 60 h60 l34 110 -128 0 z" fill="${f(0)}" stroke="#F3EEE4" stroke-width="3"/>
            <rect x="80" y="56" width="60" height="16" rx="6" fill="${f(1)}"/>`,
      dress: `<path d="M86 56 l20 -8 28 0 20 8 -10 30 0 10 18 80 -84 0 18 -80 0 -10 z" fill="${f(0)}" stroke="#F3EEE4" stroke-width="3"/>
            <line x1="114" y1="96" x2="114" y2="186" stroke="#F3EEE4" stroke-width="2" stroke-dasharray="5 5"/>`,
      quilt: ``, apron: `<path d="M94 56 h32 v14 l20 10 0 94 -72 0 0 -94 20 -10 z" fill="${f(0)}" stroke="#F3EEE4" stroke-width="3"/>
            <rect x="92" y="120" width="56" height="36" fill="${f(1)}" opacity="0.9" stroke="#F3EEE4" stroke-width="2"/>`
    };
    if (shape === "quilt") {
      let sq = "";
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        sq += `<rect x="${48 + c*27}" y="${56 + r*27}" width="25" height="25" fill="${f(r*4 + c)}" stroke="#F3EEE4" stroke-width="2"/>`;
      }
      return `<svg viewBox="0 0 200 220" aria-hidden="true">${sq}</svg>`;
    }
    return `<svg viewBox="0 0 200 220" aria-hidden="true">${shapes[shape] || shapes.bag}</svg>`;
  }

  function renderGallery() {
    const scroller = $("#gallery-scroller");
    scroller.append(...GALLERY.map((g, i) => {
      const card = el(`
        <article class="gallery-card" tabindex="0" role="button" aria-label="${esc(g.title)} by ${esc(g.maker)}, open details">
          <div class="gallery-card__art">${garmentSVG(g.shape, g.patterns)}</div>
          <div class="gallery-card__body">
            <h3>${esc(g.title)}</h3>
            <div class="gallery-card__maker">${esc(g.maker)} · ${esc(g.region)}</div>
            <div class="gallery-card__made">Made from ${esc(g.madeFrom)}</div>
          </div>
        </article>`);
      const open = () => openGalleryModal(g);
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
      return card;
    }));

    const step = () => (scroller.querySelector(".gallery-card")?.offsetWidth || 300) + 22;
    $("#gallery-prev").addEventListener("click", () => scroller.scrollBy({ left: -step(), behavior: "smooth" }));
    $("#gallery-next").addEventListener("click", () => scroller.scrollBy({ left:  step(), behavior: "smooth" }));
    scroller.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); scroller.scrollBy({ left:  step(), behavior: "smooth" }); }
      if (e.key === "ArrowLeft")  { e.preventDefault(); scroller.scrollBy({ left: -step(), behavior: "smooth" }); }
    });
  }

  function openGalleryModal(g) {
    const overlay = el(`
      <div class="modal-overlay" role="dialog" aria-modal="true" aria-label="${esc(g.title)}">
        <div class="modal" style="position:relative">
          <button class="modal__close" type="button" aria-label="Close">×</button>
          <div class="modal__art">${garmentSVG(g.shape, g.patterns)}</div>
          <div class="modal__body">
            <h3>${esc(g.title)}</h3>
            <div class="gallery-card__maker">${esc(g.maker)} · ${esc(g.region)}</div>
            <p style="margin-top:.6rem"><strong>Materials:</strong> ${esc(g.materials)}<br><strong>Made from:</strong> ${esc(g.madeFrom)}</p>
            <div class="modal__ba">
              <h4>Before</h4><p>${esc(g.before)}</p>
              <h4>After</h4><p>${esc(g.after)}</p>
            </div>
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
     IMPACT — counters, bar chart, leaderboard, progress bar (animate in view).
     ========================================================================== */
  function renderImpact() {
    // Counters
    $("#counters").append(...IMPACT.counters.map(c => el(`
      <div class="counter">
        <div class="counter__num" data-target="${c.value}" data-suffix="${esc(c.suffix)}">0</div>
        <div class="counter__label">${esc(c.label)}</div>
      </div>`)));

    // Bar chart
    const maxKg = Math.max(...IMPACT.monthly.map(m => m.kg));
    $("#bar-chart").append(...IMPACT.monthly.map(m => el(`
      <div class="bar" data-h="${(m.kg / maxKg * 100).toFixed(1)}" style="height:0">
        <b>${(m.kg/1000).toFixed(0)}k</b><span>${esc(m.month)}</span>
      </div>`)));

    // Leaderboard
    const maxPerK = Math.max(...IMPACT.leaderboard.map(l => l.perK));
    $("#leaderboard").append(...IMPACT.leaderboard.map(l => el(`
      <div class="lb-row">
        <span>${esc(l.county)}</span>
        <div class="lb-row__bar" data-w="${(l.perK / maxPerK * 100).toFixed(1)}" style="width:0"></div>
        <span class="lb-row__val">${l.perK}</span>
      </div>`)));

    // Progress bar
    const t = IMPACT.target;
    const pct = Math.min(100, (t.current / t.goal) * 100);
    $("#reuse-progress").append(el(`
      <div class="progress__track"><div class="progress__fill" data-w="${pct.toFixed(1)}">${t.current} ${esc(t.unit)}</div></div>
      <div class="progress__labels"><span>Now: ${t.current} ${esc(t.unit)}</span><span>Target: ${t.goal} ${esc(t.unit)} by ${esc(t.by)} (${esc(t.source)})</span></div>`));

    // Animate everything once the impact section scrolls into view.
    let done = false;
    const run = () => {
      if (done) return; done = true;
      $$("#bar-chart .bar").forEach(b => { b.style.height = b.dataset.h + "%"; });
      $$(".lb-row__bar").forEach(b => { b.style.width = b.dataset.w + "%"; });
      $$(".progress__fill").forEach(f => { f.style.width = f.dataset.w + "%"; });
      $$(".counter__num").forEach(countUp);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { run(); io.disconnect(); } });
    }, { threshold: 0.2 });
    io.observe($("#impact"));
  }

  function countUp(node) {
    const target = Number(node.dataset.target);
    const suffix = node.dataset.suffix || "";
    if (reduceMotion) { node.textContent = target.toLocaleString("en-IE") + suffix; return; }
    const dur = 1400, start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      node.textContent = Math.round(target * eased).toLocaleString("en-IE") + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ==========================================================================
     APP PHONE MOCKUP (pure SVG/CSS, no image).
     ========================================================================== */
  function renderPhone() {
    const svg = el(`
      <svg viewBox="0 0 300 600" role="img" aria-label="ReThread app home screen mockup">
        <rect x="10" y="10" width="280" height="580" rx="42" fill="#1F2A44"/>
        <rect x="22" y="22" width="256" height="556" rx="32" fill="#F3EEE4"/>
        <rect x="118" y="30" width="64" height="12" rx="6" fill="#1F2A44"/>
        <!-- header -->
        <text x="40" y="78" font-family="Fraunces, serif" font-size="22" font-weight="700" fill="#1F2A44">${esc(SITE.name)}</text>
        <circle cx="258" cy="70" r="12" fill="#8FA98F"/>
        <!-- nearest bin card -->
        <rect x="40" y="96" width="220" height="92" rx="16" fill="#1F2A44"/>
        <text x="56" y="124" font-family="Inter, sans-serif" font-size="12" fill="#8FA98F">NEAREST BIN</text>
        <text x="56" y="146" font-family="Inter, sans-serif" font-size="15" font-weight="700" fill="#F3EEE4">Maynooth Charity Shop</text>
        <text x="56" y="168" font-family="Inter, sans-serif" font-size="12" fill="#cdd6ce">1.2 km · open until 5</text>
        <!-- tracker card -->
        <rect x="40" y="200" width="220" height="84" rx="16" fill="#fff" stroke="#E3D8C4"/>
        <text x="56" y="226" font-family="Inter, sans-serif" font-size="12" fill="#D6453D" font-weight="700">YOUR DONATIONS</text>
        <text x="56" y="252" font-family="Fraunces, serif" font-size="24" font-weight="700" fill="#1F2A44">14 items</text>
        <text x="56" y="272" font-family="Inter, sans-serif" font-size="12" fill="#5c6472">6.8 kg kept from landfill</text>
        <!-- tutorials tabs -->
        <text x="40" y="312" font-family="Inter, sans-serif" font-size="12" font-weight="700" fill="#5c6472">TUTORIALS</text>
        <rect x="40" y="322" width="104" height="70" rx="14" fill="url(#fab-denim)"/>
        <rect x="156" y="322" width="104" height="70" rx="14" fill="url(#fab-gingham)"/>
        <rect x="40" y="404" width="104" height="70" rx="14" fill="url(#fab-corduroy)"/>
        <rect x="156" y="404" width="104" height="70" rx="14" fill="url(#fab-wool)"/>
        <!-- bottom tab bar -->
        <rect x="22" y="520" width="256" height="58" rx="0" fill="#1F2A44"/>
        <circle cx="70"  cy="549" r="6" fill="#F4A261"/>
        <circle cx="150" cy="549" r="6" fill="#8FA98F"/>
        <circle cx="230" cy="549" r="6" fill="#8FA98F"/>
      </svg>`);
    $("#app-phone").appendChild(svg);
  }

  /* ==========================================================================
     COUNTY DROPDOWNS — fill every <select> that needs the 26 counties.
     ========================================================================== */
  function fillCountySelects() {
    const names = COUNTIES.map(c => c.name);
    // Map + trace get an "all"/placeholder; forms get a required placeholder.
    const countySelect = $("#county-select");
    countySelect.append(el(`<option value="all">All counties</option>`),
      ...names.map(n => el(`<option value="${esc(n)}">${esc(n)}</option>`)));

    [["#trace-county", "Choose a county"], ["#v-county", "Choose a county"], ["#c-county", "Choose a county"]].forEach(([sel, ph]) => {
      $(sel).append(el(`<option value="" disabled selected>${esc(ph)}</option>`),
        ...names.map(n => el(`<option value="${esc(n)}">${esc(n)}</option>`)));
    });

    $("#trace-item").append(...TRACE_ITEMS.map(i => el(`<option value="${esc(i.id)}">${esc(i.label)}</option>`)));
  }

  /* ==========================================================================
     MAP — Leaflet with CARTO Positron tiles, custom markers, list sync,
     county/town/type filters, geolocation. Falls back gracefully.
     ========================================================================== */
  const IE_CENTER = [53.4, -8.0];
  const mapState = { county: "all", town: "", types: new Set(Object.keys(BIN_TYPES)), map: null, markers: {}, disp: {}, failed: false };

  function haversine(a, b) {
    const R = 6371, toRad = d => d * Math.PI / 180;
    const dLat = toRad(b[0]-a[0]), dLng = toRad(b[1]-a[1]);
    const s = Math.sin(dLat/2)**2 + Math.cos(toRad(a[0]))*Math.cos(toRad(b[0]))*Math.sin(dLng/2)**2;
    return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1-s));
  }

  function renderLegend() {
    $("#map-legend").append(...Object.entries(BIN_TYPES).map(([k, v]) =>
      el(`<div class="map-legend__row"><span class="map-legend__emoji emoji">${v.emoji}</span>${esc(v.label)}</div>`)));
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
    const term = mapState.town.trim().toLowerCase();
    return BINS.filter(b =>
      mapState.types.has(b.type) &&
      (mapState.county === "all" || b.county === mapState.county) &&
      (term === "" || b.town.toLowerCase().includes(term) || b.county.toLowerCase().includes(term))
    );
  }

  // Emoji pin: a white circle with a coloured ring, a pointer, and the emoji.
  function markerHTML(type) {
    const t = BIN_TYPES[type];
    const hub = type === "hub";
    return `<div class="rt-pin ${hub ? "rt-pin--hub" : ""}" style="--ring:${t.color}">
      <div class="rt-pin__circle"><span class="emoji">${t.emoji}</span></div>
      <div class="rt-pin__point"></div>
    </div>`;
  }

  function markerIcon(type) {
    const hub = type === "hub";
    return L.divIcon({
      className: "",
      html: markerHTML(type),
      iconSize:   hub ? [52, 62] : [40, 48],
      iconAnchor: hub ? [26, 61] : [20, 47],   // anchor on the pointer tip
      popupAnchor: hub ? [0, -54] : [0, -42]
    });
  }

  // Spread any markers that share (near-)identical coordinates so each stays
  // tappable at low zoom. Towns with distinct coordinates are left exactly put.
  function spreadCoords() {
    const groups = {};
    BINS.forEach(b => { const k = b.coords[0].toFixed(2) + "," + b.coords[1].toFixed(2); (groups[k] = groups[k] || []).push(b); });
    const disp = {};
    Object.values(groups).forEach(g => {
      if (g.length === 1) { disp[g[0].id] = g[0].coords; return; }
      const r = 0.012; // ~1.3 km
      g.forEach((b, i) => { const a = 2 * Math.PI * i / g.length; disp[b.id] = [b.coords[0] + r * Math.cos(a), b.coords[1] + r * Math.sin(a)]; });
    });
    return disp;
  }

  function initMap() {
    renderLegend();
    renderTypeChips();

    // Leaflet may have failed to load (offline / blocked).
    if (typeof L === "undefined") { showMapFallback(); renderList(); wireMapControls(); return; }

    try {
      // scrollWheelZoom starts OFF so the page scrolls freely over the map; it
      // turns on only once the user clicks the map (see below).
      const map = L.map("leaflet-map", { scrollWheelZoom: false, zoomControl: true }).setView(IE_CENTER, 7);
      mapState.map = map;
      mapState.disp = spreadCoords();

      let tilesOk = false;
      // OpenStreetMap tiles over https (no API key needed). CARTO's free Positron
      // endpoint now demands an API key, so we use OSM and apply a light-grey CSS
      // filter (see styles.css) to keep the calm, muted basemap look.
      const layer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        subdomains: "abc", maxZoom: 19
      });
      // A single successful tile proves the map works. Per-tile errors (e.g. an
      // ocean/edge tile returning 404) are normal and must NOT trigger the
      // fallback — only a total failure to load any tile does.
      // As soon as ANY tile loads, the map works: hide the fallback (in case a
      // slow first load already tripped the timeout) and cancel the timer.
      let tileTimer;
      layer.on("tileload", () => {
        tilesOk = true;
        clearTimeout(tileTimer);
        if (!$("#map-fallback").hidden) { $("#map-fallback").hidden = true; mapState.failed = false; }
      });
      layer.addTo(map);
      // Only a total failure to load any tile (after a grace period) shows it.
      tileTimer = setTimeout(() => { if (!tilesOk) showMapFallback(); }, 8000);

      // Markers, one per bin, placed on the (possibly spread) display coords.
      BINS.forEach(b => {
        const m = L.marker(mapState.disp[b.id] || b.coords, {
          icon: markerIcon(b.type),
          zIndexOffset: b.type === "hub" ? 1000 : 0,   // hubs always on top
          riseOnHover: true
        }).addTo(map);
        m.bindPopup(popupHTML(b));
        m.on("click", () => { setActiveMarker(b.id); highlightListItem(b.id, true); });
        mapState.markers[b.id] = m;
      });

      map.on("click", () => { clearListHighlight(); setActiveMarker(null); });
      // Turn the wheel zoom on only after the map is clicked.
      map.on("click", () => map.scrollWheelZoom.enable());
      map.on("focus", () => map.scrollWheelZoom.enable());

      // Keep tiles crisp: recompute size after load, on resize and when the
      // map section first scrolls into view (a hidden map lays out at 0px).
      const invalidate = () => map.invalidateSize();
      setTimeout(invalidate, 300);
      map.whenReady(() => setTimeout(invalidate, 400));
      let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(invalidate, 200); });
      new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) invalidate(); }), { threshold: 0.1 }).observe($("#map"));

      setupTwoFingerPan(map);
    } catch (err) {
      showMapFallback();
    }

    renderList();
    wireMapControls();
  }

  // Active marker: scale up + pulsing ring, brought to the front.
  function setActiveMarker(id) {
    Object.entries(mapState.markers).forEach(([mid, m]) => {
      const node = m.getElement && m.getElement();
      const pin = node && node.querySelector(".rt-pin");
      if (pin) pin.classList.remove("rt-pin--active");
      const b = BINS.find(x => x.id === Number(mid));
      m.setZIndexOffset(b && b.type === "hub" ? 1000 : 0);
    });
    if (id == null) return;
    const m = mapState.markers[id];
    const node = m && m.getElement && m.getElement();
    const pin = node && node.querySelector(".rt-pin");
    if (pin) pin.classList.add("rt-pin--active");
    if (m) m.setZIndexOffset(2000);
  }

  // On touch devices, require two fingers to pan so one finger scrolls the page.
  function setupTwoFingerPan(map) {
    const touch = ("ontouchstart" in window) || navigator.maxTouchPoints > 0;
    if (!touch) return;
    const cont = map.getContainer();
    const wrap = $(".map-wrap");
    let hint = $(".map-hint");
    if (!hint) { hint = el('<div class="map-hint">Use two fingers to move the map</div>'); wrap.appendChild(hint); }
    let hideT;
    const showHint = () => { hint.classList.add("show"); clearTimeout(hideT); hideT = setTimeout(() => hint.classList.remove("show"), 1200); };

    map.dragging.disable();
    cont.addEventListener("touchstart", (e) => {
      if (e.touches.length >= 2) { map.dragging.enable(); hint.classList.remove("show"); }
      else { map.dragging.disable(); }
    }, { passive: true });
    cont.addEventListener("touchmove", (e) => { if (e.touches.length < 2) showHint(); }, { passive: true });
    cont.addEventListener("touchend", () => { if (map.dragging.enabled()) map.dragging.disable(); }, { passive: true });
  }

  function fitIreland() {
    if (!mapState.map) return;
    mapState.map.invalidateSize();
    const b = L.latLngBounds(BINS.map(x => mapState.disp[x.id] || x.coords));
    mapState.map.fitBounds(b, { padding: [36, 36] });
  }

  function popupHTML(b) {
    const t = BIN_TYPES[b.type];
    const dir = `https://www.google.com/maps/dir/?api=1&destination=${b.coords[0]},${b.coords[1]}`;
    return `<div class="rt-popup__head"><span class="rt-popup__emoji emoji">${t.emoji}</span><strong>${esc(b.name)}</strong></div>
      <em>${esc(t.label)}</em><br>${esc(b.town)}, ${esc(b.county)}<br>Open: ${esc(b.hours)}<br>Takes: ${esc(b.accepts)}<br>
      <a class="rt-popup__dir" href="${dir}" target="_blank" rel="noopener">Get directions ↗</a>`;
  }

  function showMapFallback() {
    if (mapState.failed) return;
    mapState.failed = true;
    $("#map-fallback").hidden = false;
  }

  function renderList() {
    const bins = filteredBins();
    const list = $("#loc-list");
    list.innerHTML = "";
    $("#loc-count").textContent = `${bins.length} location${bins.length === 1 ? "" : "s"}` +
      (mapState.county !== "all" ? ` in ${mapState.county}` : "");
    list.append(...bins.map(b => {
      const item = el(`
        <li class="loc-item" data-id="${b.id}" tabindex="0" role="button">
          <div class="loc-item__name"><span class="loc-item__emoji emoji">${BIN_TYPES[b.type].emoji}</span>${esc(b.name)}</div>
          <div class="loc-item__meta">${esc(b.town)}, ${esc(b.county)} · ${esc(b.hours)}</div>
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
    if (mapState.map && mapState.markers[id]) {
      mapState.map.flyTo(mapState.disp[id] || b.coords, 11, { duration: 0.8 });
      mapState.markers[id].openPopup();
      setActiveMarker(id);
    }
    highlightListItem(id, false);
  }

  function highlightListItem(id, scroll) {
    clearListHighlight();
    const item = $(`.loc-item[data-id="${id}"]`);
    if (item) { item.classList.add("active"); if (scroll) item.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  }
  function clearListHighlight() { $$(".loc-item.active").forEach(i => i.classList.remove("active")); }

  function applyFilters() {
    renderList();
    // Show/hide markers to match the filter.
    if (mapState.map) {
      const visible = new Set(filteredBins().map(b => b.id));
      Object.entries(mapState.markers).forEach(([id, m]) => {
        const on = visible.has(Number(id));
        if (on && !mapState.map.hasLayer(m)) m.addTo(mapState.map);
        if (!on && mapState.map.hasLayer(m)) mapState.map.removeLayer(m);
      });
    }
  }

  function wireMapControls() {
    $("#county-select").addEventListener("change", (e) => {
      mapState.county = e.target.value;
      applyFilters();
      if (mapState.map && mapState.county !== "all") {
        const c = COUNTIES.find(x => x.name === mapState.county);
        if (c) mapState.map.flyTo(c.coords, 9, { duration: 0.8 });
      } else if (mapState.map) {
        mapState.map.flyTo(IE_CENTER, 7, { duration: 0.8 });
      }
    });

    $("#reset-view").addEventListener("click", fitIreland);

    $("#town-search").addEventListener("input", (e) => { mapState.town = e.target.value; applyFilters(); });

    $("#locate-btn").addEventListener("click", () => {
      const countEl = $("#loc-count");
      if (!navigator.geolocation) { countEl.textContent = "Location isn't available in this browser — use the county picker instead."; return; }
      countEl.textContent = "Finding your location…";
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const me = [pos.coords.latitude, pos.coords.longitude];
          // Nearest from the currently visible set (fall back to all).
          const pool = filteredBins().length ? filteredBins() : BINS;
          let best = pool[0], bestD = Infinity;
          pool.forEach(b => { const d = haversine(me, b.coords); if (d < bestD) { bestD = d; best = b; } });
          focusBin(best.id);
          countEl.textContent = `Nearest to you: ${best.name}, ${best.town} (about ${bestD.toFixed(1)} km).`;
        },
        () => { countEl.textContent = "No location permission — no problem, use the county picker or search instead."; },
        { timeout: 8000 }
      );
    });
  }

  /* ==========================================================================
     TRACE A DONATION — animate the journey, then show distance + weight saved.
     ========================================================================== */
  function renderTrace() {
    $("#trace-start").addEventListener("click", runTrace);
    // Draw the empty 6-step track up front.
    drawTraceSteps(null);
  }

  function drawTraceSteps(active) {
    const steps = ["Dropped", "To the hub", "Sorted", "Cleaned", "Upcycled", "Redistributed"];
    const track = $("#trace-track");
    track.innerHTML = "";
    track.append(...steps.map((s, i) => el(`
      <div class="trace-step ${active !== null && i <= active ? "on" : ""}">
        <div class="trace-step__dot">${i + 1}</div>
        <div class="trace-step__label">${esc(s)}</div>
      </div>`)));
  }

  function runTrace() {
    const countyName = $("#trace-county").value;
    const itemId = $("#trace-item").value;
    if (!countyName) { $("#trace-county").focus(); return; }
    const county = COUNTIES.find(c => c.name === countyName);
    const item = TRACE_ITEMS.find(i => i.id === itemId);
    const hub = HUBS.find(h => h.name.startsWith(county.hub));
    const maker = TRACE_MAKERS[county.province];
    const dist = haversine(county.coords, hub.coords);
    // Round trip-ish journey estimate (collection + delivery back out).
    const totalDist = (dist * 1.6 + 12).toFixed(0);

    const result = $("#trace-result");
    result.hidden = true;

    // Animate steps one by one (or jump if reduced motion).
    let i = 0;
    const show = () => {
      drawTraceSteps(i);
      if (i < 5) { i++; if (reduceMotion) show(); else setTimeout(show, 500); }
      else {
        result.innerHTML = `
          <div class="trace__story">
            Your <strong>${esc(item.label.toLowerCase())}</strong> left a bin in <strong>${esc(county.name)}</strong>,
            travelled to the <strong>${esc(hub.name)}</strong>, and was sorted and cleaned by the local team.
            <strong>${esc(maker)}</strong> turned it into <strong>${esc(item.newPiece)}</strong>,
            then it went back out into the community — donated or sold close to where it started.
          </div>
          <div class="trace__metrics">
            <div class="trace__metric"><b>${totalDist}</b><span>km travelled</span></div>
            <div class="trace__metric"><b>${item.weight.toFixed(1)}</b><span>kg saved from landfill</span></div>
          </div>`;
        result.hidden = false;
      }
    };
    show();
  }

  /* ==========================================================================
     FORMS — preventDefault, inline thank-you naming the nearest hub.
     ========================================================================== */
  function nearestHubName(countyName) {
    const c = COUNTIES.find(x => x.name === countyName);
    return c ? `${c.hub} Hub` : "your regional hub";
  }

  function initForms() {
    const wire = (formSel, countySel, noteSel, msgFn) => {
      $(formSel).addEventListener("submit", (e) => {
        e.preventDefault();
        const county = $(countySel).value;
        if (!county) { $(countySel).focus(); return; }
        const note = $(noteSel);
        note.textContent = msgFn(county);
        note.classList.add("show");
      });
    };
    wire("#volunteer-form", "#v-county", "#volunteer-note",
      (c) => `Thanks for signing up. Your nearest hub is the ${nearestHubName(c)} — they'll be in touch. (Demo only; nothing was sent.)`);
    wire("#collection-form", "#c-county", "#collection-note",
      (c) => `Thanks — a request for ${c} would go to the ${nearestHubName(c)}. (Demo only; nothing was sent.)`);
  }

  /* ==========================================================================
     KEYBOARD SHORTCUTS — number keys 1–9 jump to the main sections.
     ========================================================================== */
  function initShortcuts() {
    const targets = ["hero","problem","mission","process","network","map","trace","diy","gallery"];
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= 9) {
        const section = document.getElementById(targets[n - 1]);
        if (section) { section.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); }
      }
    });
  }

  /* ==========================================================================
     BOOT
     ========================================================================== */
  function init() {
    injectFabricDefs();
    fillSiteText();
    initBanner();
    initNav();
    renderHero();
    renderProblem();
    renderProcess();
    renderHubs();
    fillCountySelects();
    initMap();
    renderTrace();
    renderDIY();
    renderGallery();
    renderImpact();
    renderRollout();
    renderPhone();
    renderPartners();
    initForms();
    initShortcuts();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
