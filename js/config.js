/*
  config.js — your site settings. This is the file you fill in once.

  supabaseUrl / supabaseKey: from your Supabase project
    (Project Settings → API). Use the "publishable" or "anon public" key.
    That key is meant to be public; the database rules in supabase/setup.sql
    are what keep the garden safe. NEVER paste the "secret" or
    "service_role" key here.

  Leave them empty and the garden still works, but only on your own computer.
*/
window.SALINA_CONFIG = {
  supabaseUrl: 'https://udtvrkdpewfmakqhblif.supabase.co',
  supabaseKey: 'sb_publishable_vK845oznyUXrAk4KTcSZYg_MsgsLlKW',

  // contactKey: your Web3Forms access key, so the "me" pop-up can email you.
  contactKey: 'efb3829b-ebe1-4497-bbe5-67a3c9524435'
};
