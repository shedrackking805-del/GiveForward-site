const SUPABASE_URL =
  "https://uvfxghdsmwipqoldjsbe.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_yw4waXgTA9FgBdCANY0Ubw_HrTxukv0";

const supabase =
  window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    }
  );
