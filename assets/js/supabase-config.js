/* =========================================================
   ALARMASPRO SECURITY — Configuración de Supabase
   ========================================================= */

const SUPABASE_URL = "https://ujrbopsrumkrvmxrwwzp.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_GpQ2wdTfJQMNCdt4w4KMxQ_HV-Giek3";
const SUPABASE_BUCKET = "alarmaspro-imagenes";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
