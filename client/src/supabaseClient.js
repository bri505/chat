
import { createClient } from "@supabase/supabase-js";

// Base de datos de usuarios
export const supabaseUsers = createClient(
  "https://nfvbefghjzdrwkbgkult.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5mdmJlZmdoanpkcndrYmdrdWx0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkxMTU3NTEsImV4cCI6MjA3NDY5MTc1MX0.KeHzrbUPp3gGiUcj0JiM0sPKsKsZOe_Ua82U58bfrzo"
);

// Base de datos de mensajes
export const supabaseMessages = createClient(
  "https://pniqhmoctdrxkojpztys.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBuaXFobW9jdGRyeGtvanB6dHlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAzOTQzMzQsImV4cCI6MjA3NTk3MDMzNH0.GLz-JvuOMZbMDPQ0jp6_ZsFvfZp488ycd6J0_YY99dg"
);
