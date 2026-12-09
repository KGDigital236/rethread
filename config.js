/* ============================================================================
   config.js — Supabase connection for gallery uploads.
   The publishable (anon) key is SAFE to ship in client code: row level
   security only lets visitors READ. Writing needs a signed-in session, and
   public sign-ups are switched off, so only the site owner can write.
   NEVER put the service_role / secret key in this site.
   ============================================================================ */
window.RETHREAD_SUPABASE = {
  url: "https://rhmcsvhhvahdourupchh.supabase.co",
  key: "sb_publishable_1rIeNPh2zlRNrt9ss0ilCQ_-XRkSZjm",
  bucket: "uploads",
  table: "uploads"
};
