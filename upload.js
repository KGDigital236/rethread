/* ============================================================================
   upload.js — owner-only gallery manager (upload.html).
   Sign in with Supabase email/password, resize photos in the browser, upload
   them to the "uploads" bucket, and edit / reorder / delete gallery rows.
   Security lives in Supabase row level security: this page only works for a
   signed-in user, and public sign-ups are off.
   ============================================================================ */
(function () {
  "use strict";

  const CFG = window.RETHREAD_SUPABASE || {};
  const MAX_BYTES = 15 * 1024 * 1024;
  const MAX_SIDE = 1600;
  const QUALITY = 0.82;

  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const publicUrl = (path) => `${CFG.url}/storage/v1/object/public/${CFG.bucket}/${path.split("/").map(encodeURIComponent).join("/")}`;
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

  if (!CFG.url || !CFG.key || !window.supabase) { $("#up-config-error").hidden = false; return; }
  const sb = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true } });

  let rows = [];        // current gallery rows, in display order
  let busy = false;     // blocks overlapping reorder writes

  /* ---------------- Auth ---------------- */
  function showSignedIn(user) {
    $("#signin-card").hidden = true;
    $("#manage-area").hidden = false;
    $("#who-email").textContent = user.email || "";
    loadList();
  }
  function showSignedOut() {
    $("#manage-area").hidden = true;
    $("#signin-card").hidden = false;
    $("#up-queue").innerHTML = "";
    $("#up-list").innerHTML = "";
    $("#pw-form").reset(); $("#pw-status").textContent = "";
    rows = [];
  }

  $("#signin-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = $("#signin-email").value.trim(), password = $("#signin-password").value;
    const err = $("#signin-error"), btn = $("#signin-btn");
    err.textContent = "";
    if (!email || !password) { err.textContent = "Enter your email and password."; return; }
    btn.disabled = true; btn.textContent = "Signing in…";
    const { error } = await sb.auth.signInWithPassword({ email, password });
    btn.disabled = false; btn.textContent = "Sign in";
    if (error) {
      err.textContent = /invalid/i.test(error.message) ? "Wrong email or password. Try again." : "Couldn't sign in: " + error.message;
      $("#signin-password").select();
      return;
    }
    $("#signin-password").value = "";
  });

  $("#signout-btn").addEventListener("click", async () => { await sb.auth.signOut(); });

  $("#pw-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const a = $("#pw-new").value, b = $("#pw-new2").value, st = $("#pw-status"), btn = $("#pw-btn");
    st.className = "up-status up-status--err";
    if (a.length < 10) { st.textContent = "Use at least 10 characters."; return; }
    if (a !== b) { st.textContent = "The two passwords don't match."; return; }
    btn.disabled = true; st.className = "up-status"; st.textContent = "Updating…";
    const { error } = await sb.auth.updateUser({ password: a });
    btn.disabled = false;
    if (error) { st.className = "up-status up-status--err"; st.textContent = "Couldn't update: " + error.message; return; }
    $("#pw-form").reset();
    st.className = "up-status up-status--ok"; st.textContent = "Password updated ✓ Use the new one next time you sign in.";
  });

  sb.auth.onAuthStateChange((event, session) => {
    // Defer: supabase-js advises not awaiting other calls inside this callback.
    setTimeout(() => { if (session && session.user) showSignedIn(session.user); else showSignedOut(); }, 0);
  });

  /* ---------------- Picking files ---------------- */
  const dz = $("#dropzone"), input = $("#file-input");
  input.addEventListener("change", () => { addFiles(input.files); input.value = ""; });
  ["dragenter", "dragover"].forEach(ev => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add("is-over"); }));
  ["dragleave", "drop"].forEach(ev => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove("is-over"); }));
  dz.addEventListener("drop", (e) => { if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files); });

  function addFiles(list) { Array.from(list || []).forEach(addFile); }

  async function addFile(file) {
    const id = uid();
    const item = el(`
      <li class="up-item" data-id="${id}">
        <div class="up-item__thumb"><span class="up-item__ph">Preparing…</span></div>
        <div class="up-item__body">
          <p class="up-item__file">${esc(file.name)}</p>
          <p class="up-status" role="status"></p>
        </div>
      </li>`);
    $("#up-queue").appendChild(item);
    const status = $(".up-status", item);

    if (!/^image\//.test(file.type) && !/\.(heic|heif|jpe?g|png|webp|gif)$/i.test(file.name)) {
      return fail(item, "Not an image file.", true);
    }
    if (file.size > MAX_BYTES) {
      return fail(item, `Too big (${(file.size / 1048576).toFixed(1)} MB). The limit is 15 MB.`, true);
    }
    let blob;
    try { blob = await resizeToJpeg(file); }
    catch (_) { return fail(item, "This photo couldn't be read. Try exporting it as JPEG first.", true); }

    const url = URL.createObjectURL(blob);
    $(".up-item__thumb", item).innerHTML = `<img src="${url}" alt="" width="160" height="120">`;
    $(".up-item__body", item).innerHTML = `
      <p class="up-item__file">${esc(file.name)} · ${(blob.size / 1024).toFixed(0)} KB after resize</p>
      ${fieldsHTML(id, {})}
      <div class="up-item__actions">
        <button class="btn btn--primary btn--sm" type="button" data-act="upload">Upload</button>
        <button class="btn btn--ghost btn--sm" type="button" data-act="remove">Remove</button>
      </div>
      <p class="up-status" role="status" aria-live="polite"></p>`;
    $('[data-act="remove"]', item).addEventListener("click", () => { URL.revokeObjectURL(url); item.remove(); });
    $('[data-act="upload"]', item).addEventListener("click", () => uploadItem(item, blob, url));
  }

  function fail(item, msg, removable) {
    item.classList.add("is-error");
    const s = $(".up-status", item);
    s.textContent = msg; s.className = "up-status up-status--err";
    if (removable && !$('[data-act="remove"]', item)) {
      const b = el(`<button class="btn btn--ghost btn--sm" type="button" data-act="remove">Remove</button>`);
      b.addEventListener("click", () => item.remove());
      $(".up-item__body", item).appendChild(b);
    }
  }

  function fieldsHTML(id, v) {
    return `
      <div class="up-fields">
        <div class="field"><label for="t-${id}">Title</label><input id="t-${id}" data-f="title" type="text" maxlength="120" value="${esc(v.title)}"></div>
        <div class="field"><label for="m-${id}">Maker</label><input id="m-${id}" data-f="maker" type="text" maxlength="120" value="${esc(v.maker)}"></div>
        <div class="field"><label for="f-${id}">Made from</label><input id="f-${id}" data-f="made_from" type="text" maxlength="200" value="${esc(v.made_from)}"></div>
        <div class="field field--wide"><label for="d-${id}">Description</label><textarea id="d-${id}" data-f="description" rows="3" maxlength="1500">${esc(v.description)}</textarea></div>
      </div>`;
  }
  function readFields(scope) {
    const o = {};
    scope.querySelectorAll("[data-f]").forEach(i => { o[i.dataset.f] = i.value.trim(); });
    return o;
  }

  /* ---------------- Resize + orientation ---------------- */
  async function decode(file) {
    // createImageBitmap applies EXIF rotation with imageOrientation: "from-image".
    if (window.createImageBitmap) {
      try { return await createImageBitmap(file, { imageOrientation: "from-image" }); } catch (_) { /* fall through */ }
    }
    // Fallback: <img> (modern browsers also honour EXIF orientation here).
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      await img.decode();
      return img;
    } finally { URL.revokeObjectURL(url); }
  }
  /* HEIC/HEIF (iPhone and Mac Photos): Safari decodes these natively, but
     Chrome/Firefox/Edge on a Mac can't. Only then, load a converter on demand. */
  const HEIC2ANY = { src: "https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js", sri: "sha384-OTofQ0MEeiSgh62havBcemCIK0gqj809wX6UA0uPISNMRnR6NZyCdGzX3SbLrgwL" };
  const isHeic = (f) => /image\/hei[cf]/i.test(f.type) || /\.hei[cf]$/i.test(f.name);
  let heicLoader = null;
  function loadHeic2any() {
    if (window.heic2any) return Promise.resolve(window.heic2any);
    if (!heicLoader) heicLoader = new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = HEIC2ANY.src; s.integrity = HEIC2ANY.sri; s.crossOrigin = "anonymous";
      s.onload = () => window.heic2any ? res(window.heic2any) : rej(new Error("heic2any missing"));
      s.onerror = () => { heicLoader = null; rej(new Error("heic2any failed to load")); };
      document.head.appendChild(s);
    });
    return heicLoader;
  }
  async function decodeAny(file) {
    try { return await decode(file); }
    catch (err) {
      if (!isHeic(file)) throw err;
      const heic2any = await loadHeic2any();
      const out = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.92 });
      return decode(Array.isArray(out) ? out[0] : out);
    }
  }

  async function resizeToJpeg(file) {
    const src = await decodeAny(file);
    const w0 = src.width || src.naturalWidth, h0 = src.height || src.naturalHeight;
    if (!w0 || !h0) throw new Error("empty image");
    const scale = Math.min(1, MAX_SIDE / Math.max(w0, h0));
    const w = Math.round(w0 * scale), h = Math.round(h0 * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h);   // flatten PNG transparency
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(src, 0, 0, w, h);
    if (src.close) src.close();
    const blob = await new Promise(res => canvas.toBlob(res, "image/jpeg", QUALITY));
    if (!blob) throw new Error("encode failed");
    return blob;
  }

  /* ---------------- Upload ---------------- */
  async function uploadItem(item, blob, url) {
    const status = $(".up-item__body > .up-status", item);
    const btns = item.querySelectorAll("button");
    const meta = readFields(item);
    if (!meta.title) { status.className = "up-status up-status--err"; status.textContent = "Add a title first."; $('[data-f="title"]', item).focus(); return; }

    btns.forEach(b => b.disabled = true);
    item.classList.add("is-busy");
    status.className = "up-status"; status.textContent = "Uploading…";

    const path = `${new Date().toISOString().slice(0, 10)}/${uid()}.jpg`;
    const up = await sb.storage.from(CFG.bucket).upload(path, blob, { contentType: "image/jpeg", cacheControl: "3600", upsert: false });
    if (up.error) return uploadFailed(item, status, btns, "Upload failed: " + up.error.message);

    const nextOrder = rows.length ? Math.max(...rows.map(r => r.sort_order)) + 1 : 0;
    const ins = await sb.from(CFG.table).insert({ image_path: path, page: "gallery", sort_order: nextOrder, ...meta }).select().single();
    if (ins.error) {
      await sb.storage.from(CFG.bucket).remove([path]);   // don't leave an orphan file
      return uploadFailed(item, status, btns, "Saving failed: " + ins.error.message);
    }
    item.classList.remove("is-busy");
    item.classList.add("is-done");
    status.className = "up-status up-status--ok";
    status.textContent = "Uploaded ✓ Now in the gallery.";
    item.querySelectorAll("input, textarea").forEach(i => i.disabled = true);
    $('[data-act="upload"]', item).remove();
    const rm = $('[data-act="remove"]', item);
    rm.disabled = false; rm.textContent = "Clear";
    rm.onclick = () => { URL.revokeObjectURL(url); item.remove(); };
    rows.push(ins.data);
    renderList();
  }
  function uploadFailed(item, status, btns, msg) {
    item.classList.remove("is-busy");
    btns.forEach(b => b.disabled = false);
    status.className = "up-status up-status--err";
    status.textContent = msg + " Try again.";
  }

  /* ---------------- List: edit / reorder / delete ---------------- */
  async function loadList() {
    const st = $("#list-status");
    st.textContent = "Loading…";
    const { data, error } = await sb.from(CFG.table).select("*").eq("page", "gallery")
      .order("sort_order", { ascending: true }).order("created_at", { ascending: true });
    if (error) { st.textContent = "Couldn't load the list: " + error.message; return; }
    rows = data || [];
    renderList();
  }

  function renderList() {
    const list = $("#up-list"), st = $("#list-status");
    st.textContent = rows.length ? `${rows.length} photo${rows.length === 1 ? "" : "s"} in the gallery, shown in this order.` : "Nothing uploaded yet.";
    list.innerHTML = "";
    rows.forEach((r, i) => {
      const li = el(`
        <li class="up-row" data-id="${esc(r.id)}">
          <div class="up-item__thumb"><img src="${esc(publicUrl(r.image_path))}" alt="${esc(r.title)}" width="160" height="120" loading="lazy"></div>
          <div class="up-item__body">
            ${fieldsHTML(r.id, r)}
            <div class="up-item__actions">
              <button class="btn btn--primary btn--sm" type="button" data-act="save">Save changes</button>
              <button class="btn btn--ghost btn--sm up-icon" type="button" data-act="up" aria-label="Move ${esc(r.title)} up" ${i === 0 ? "disabled" : ""}>↑ Up</button>
              <button class="btn btn--ghost btn--sm up-icon" type="button" data-act="down" aria-label="Move ${esc(r.title)} down" ${i === rows.length - 1 ? "disabled" : ""}>↓ Down</button>
              <button class="btn btn--ghost btn--sm btn--danger" type="button" data-act="delete">Delete</button>
            </div>
            <div class="up-confirm" hidden>
              <span>Are you sure? This removes the photo for good.</span>
              <button class="btn btn--sm btn--danger-solid" type="button" data-act="confirm">Yes, delete</button>
              <button class="btn btn--ghost btn--sm" type="button" data-act="cancel">Cancel</button>
            </div>
            <p class="up-status" role="status" aria-live="polite"></p>
          </div>
        </li>`);
      const st2 = $(".up-status", li);
      $('[data-act="save"]', li).addEventListener("click", () => saveRow(r, li, st2));
      $('[data-act="up"]', li).addEventListener("click", () => move(i, -1));
      $('[data-act="down"]', li).addEventListener("click", () => move(i, 1));
      $('[data-act="delete"]', li).addEventListener("click", () => { $(".up-confirm", li).hidden = false; $('[data-act="confirm"]', li).focus(); });
      $('[data-act="cancel"]', li).addEventListener("click", () => { $(".up-confirm", li).hidden = true; $('[data-act="delete"]', li).focus(); });
      $('[data-act="confirm"]', li).addEventListener("click", () => deleteRow(r, li, st2));
      list.appendChild(li);
    });
  }

  async function saveRow(r, li, st) {
    const meta = readFields(li);
    if (!meta.title) { st.className = "up-status up-status--err"; st.textContent = "Title can't be empty."; return; }
    st.className = "up-status"; st.textContent = "Saving…";
    const { data, error } = await sb.from(CFG.table).update(meta).eq("id", r.id).select().single();
    if (error) { st.className = "up-status up-status--err"; st.textContent = "Couldn't save: " + error.message; return; }
    Object.assign(r, data);
    st.className = "up-status up-status--ok"; st.textContent = "Saved ✓";
  }

  async function move(i, dir) {
    const j = i + dir;
    if (busy || j < 0 || j >= rows.length) return;
    busy = true;
    const st = $("#list-status");
    [rows[i], rows[j]] = [rows[j], rows[i]];
    // Re-number everything 0..n-1 and write only the rows that changed.
    const changed = [];
    rows.forEach((r, k) => { if (r.sort_order !== k) { r.sort_order = k; changed.push(r); } });
    renderList();
    st.textContent = "Saving order…";
    const results = await Promise.all(changed.map(r => sb.from(CFG.table).update({ sort_order: r.sort_order }).eq("id", r.id)));
    const bad = results.find(x => x.error);
    busy = false;
    if (bad) { st.textContent = "Couldn't save the new order: " + bad.error.message; await loadList(); return; }
    renderList();
    const btn = $(`.up-row[data-id="${CSS.escape(rows[j].id)}"] [data-act="${dir < 0 ? "up" : "down"}"]`);
    (btn && !btn.disabled ? btn : $(`.up-row[data-id="${CSS.escape(rows[j].id)}"] [data-act="save"]`)).focus();
  }

  async function deleteRow(r, li, st) {
    li.querySelectorAll("button").forEach(b => b.disabled = true);
    st.className = "up-status"; st.textContent = "Deleting…";
    const del = await sb.from(CFG.table).delete().eq("id", r.id);
    if (del.error) {
      li.querySelectorAll("button").forEach(b => b.disabled = false);
      st.className = "up-status up-status--err"; st.textContent = "Couldn't delete: " + del.error.message;
      return;
    }
    const rm = await sb.storage.from(CFG.bucket).remove([r.image_path]);
    rows = rows.filter(x => x.id !== r.id);
    renderList();
    if (rm.error) $("#list-status").textContent = "Removed from the gallery, but the file couldn't be deleted: " + rm.error.message;
  }
})();
