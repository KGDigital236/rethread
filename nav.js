/* ============================================================================
   nav.js — shared navigation chrome for every page of the ReThread deck.
   One ordered PAGES array drives: the top bar, the progress bar + "Section N
   of 11" label, the small Previous/Next arrows beside the title, the big
   bottom Previous/Next card nav, and left/right arrow-key navigation.
   Change the running order in ONE place: the PAGES array below.
   Each page sets <body data-page="N"> (1-based) to say which page it is.
   ============================================================================ */
(function () {
  "use strict";

  // The running order. nav = short label for the top bar; title = full name.
  const PAGES = [
    { file: "index.html",        nav: "Welcome",      title: "Welcome" },
    { file: "problem.html",      nav: "Problem",      title: "The problem" },
    { file: "how-it-works.html", nav: "How it works", title: "How it works" },
    { file: "bins.html",         nav: "Find a bin",   title: "Find a bin" },
    { file: "trace.html",        nav: "Trace",        title: "Trace a donation" },
    { file: "diy.html",          nav: "DIY",          title: "DIY at home" },
    { file: "gallery.html",      nav: "Gallery",      title: "Upcycle gallery" },
    { file: "impact.html",       nav: "Impact",       title: "Our impact" },
    { file: "rollout.html",      nav: "Rollout",      title: "Rollout plan" },
    { file: "app.html",          nav: "Get the app",  title: "Get the app" },
    { file: "join.html",         nav: "Get involved", title: "Get involved" }
  ];
  const TOTAL = PAGES.length;

  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const node = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };

  const idx = Math.max(0, Math.min(TOTAL - 1, (parseInt(document.body.dataset.page, 10) || 1) - 1));
  const prev = idx > 0 ? PAGES[idx - 1] : null;
  const next = idx < TOTAL - 1 ? PAGES[idx + 1] : null;

  const needleSVG = `<svg class="brand__logo" viewBox="0 0 32 32" aria-hidden="true">
    <line x1="7" y1="25" x2="25" y2="7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="25" cy="7" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/>
    <path d="M7 25 C3 25 3 19 8 19 C12 19 10 15 6 16" fill="none" stroke="#D6453D" stroke-width="1.8" stroke-linecap="round"/>
  </svg>`;

  /* ---- Top bar + progress ------------------------------------------------- */
  function buildHeader() {
    const links = PAGES.map((p, i) =>
      `<a href="${p.file}" class="topnav__link${i === idx ? " is-current" : ""}"${i === idx ? ' aria-current="page"' : ""}>${esc(p.nav)}</a>`
    ).join("");

    const header = node(`
      <header class="topbar">
        <div class="topbar__inner">
          <a class="brand" href="index.html" aria-label="ReThread, back to start">${needleSVG}<span class="brand__name">ReThread</span></a>
          <button class="topnav__toggle" type="button" aria-expanded="false" aria-controls="topnav">Menu</button>
          <nav class="topnav" id="topnav" aria-label="Sections">${links}</nav>
        </div>
        <div class="progress-strip">
          <div class="progress-strip__bar"><span style="width:${((idx + 1) / TOTAL * 100).toFixed(1)}%"></span></div>
          <span class="progress-strip__label">Section ${idx + 1} of ${TOTAL}</span>
        </div>
      </header>`);

    const toggle = header.querySelector(".topnav__toggle");
    toggle.addEventListener("click", () => {
      const open = header.classList.toggle("topbar--open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    header.querySelectorAll(".topnav__link").forEach(a =>
      a.addEventListener("click", () => header.classList.remove("topbar--open")));

    const mount = document.getElementById("site-top");
    if (mount) mount.replaceWith(header); else document.body.insertBefore(header, document.body.firstChild);
  }

  /* ---- Mini Previous/Next arrows beside the page title -------------------- */
  function buildMiniNav() {
    const top = document.querySelector(".page-head__top");
    if (!top) return;
    const h1 = top.querySelector("h1");
    const mkMini = (p, dir) => {
      if (!p) return node(`<span class="mini-nav mini-nav--ghost" aria-hidden="true"></span>`);
      const label = dir === "prev" ? "Previous section" : "Next section";
      const glyph = dir === "prev" ? "‹" : "›";
      return node(`<a class="mini-nav" href="${p.file}" aria-label="${label}: ${esc(p.title)}" title="${esc(p.title)}">${glyph}</a>`);
    };
    top.insertBefore(mkMini(prev, "prev"), h1);
    top.appendChild(mkMini(next, "next"));
  }

  /* ---- Big bottom card nav ------------------------------------------------- */
  function buildBottomNav() {
    const prevHTML = prev
      ? `<a class="pager pager--prev" href="${prev.file}"><span class="pager__dir">‹ Previous</span><span class="pager__name">${esc(prev.title)}</span></a>`
      : `<span class="pager pager--empty" aria-hidden="true"></span>`;
    const nextHTML = next
      ? `<a class="pager pager--next" href="${next.file}"><span class="pager__dir">Next ›</span><span class="pager__name">${esc(next.title)}</span></a>`
      : `<a class="pager pager--next pager--restart" href="index.html"><span class="pager__dir">↩ Back to start</span><span class="pager__name">Welcome</span></a>`;

    const bottom = node(`<nav class="pager-bar" aria-label="Page navigation">${prevHTML}${nextHTML}</nav>`);
    const mount = document.getElementById("site-bottom");
    if (mount) mount.replaceWith(bottom); else document.body.appendChild(bottom);
    // Small owner link to the (unlisted) gallery manager.
    bottom.after(node(`<footer class="site-foot"><a href="upload.html">Manage</a></footer>`));
  }

  /* ---- Keyboard: left/right move between pages ----------------------------- */
  function initKeyboard() {
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const a = document.activeElement;
      const tag = (a && a.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      // Let the map and the gallery keep their own arrow-key behaviour.
      if (a && (a.closest("#leaflet-map") || a.closest(".gallery__scroller"))) return;
      if (document.querySelector(".modal-overlay")) return;
      if (e.key === "ArrowRight" && next) { e.preventDefault(); location.href = next.file; }
      if (e.key === "ArrowLeft" && prev)  { e.preventDefault(); location.href = prev.file; }
    });
  }

  function init() { buildHeader(); buildMiniNav(); buildBottomNav(); initKeyboard(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  // Expose for debugging/clarity.
  window.RETHREAD_PAGES = PAGES;
})();
