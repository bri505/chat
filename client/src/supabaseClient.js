import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://nfvbefghjzdrwkbgkult.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5mdmJlZmdoanpkcndrYmdrdWx0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkxMTU3NTEsImV4cCI6MjA3NDY5MTc1MX0.KeHzrbUPp3gGiUcj0JiM0sPKsKsZOe_Ua82U58bfrzo";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
