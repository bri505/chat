import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://pniqhmoctdrxkojpztys.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBuaXFobW9jdGRyeGtvanB6dHlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAzOTQzMzQsImV4cCI6MjA3NTk3MDMzNH0.GLz-JvuOMZbMDPQ0jp6_ZsFvfZp488ycd6J0_YY99dg";

export const supabaseMessages = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storageKey: "supabase-auth-mensajes", // 🔑 clave única diferente
  },
});
