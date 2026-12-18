
const SUPABASE_URL = "https://wqytytvpqgydliafgpix.supabase.co";

const SUPABASE_KEY = "sb_publishable_XoruLqnKuPABxfu0HFG8wQ_Mv6z13lx";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

window.slorySupabase = supabaseClient;
