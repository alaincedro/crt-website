/* CRT site + admin dashboard settings.
   Paste the two values from Supabase → Project Settings → API.
   The publishable key (sb_publishable_…) is safe to publish: the database rules only let
   the website ADD enquiries and READ prices. Never paste the service_role key here.
   While these are empty, the website works as before and the dashboard runs in demo mode. */
window.CRT_CONFIG = {
  // Supabase project "crt-website" (West EU, Ireland)
  SUPABASE_URL: 'https://xwymonxbaokdjhywqydu.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_XFVlHUL2liUt14cgYjg9Gg_OrGEQtvU'   // new publishable key (2026-12-02); the old anon JWT retires early 2027
};
