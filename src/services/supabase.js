import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Supabase environment variables are missing.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Track genuine password-recovery sessions separately from normal sign-in sessions.
let passwordRecoveryDetected = false;

supabase.auth.onAuthStateChange((event, session) => {
  console.info("[Aegis Auth Event]", event, {
    hasSession: Boolean(session),
  });

  if (event === "PASSWORD_RECOVERY") {
    passwordRecoveryDetected = true;
  }

  if (event === "SIGNED_OUT") {
    passwordRecoveryDetected = false;
  }
});

export function isPasswordRecoverySession() {
  return passwordRecoveryDetected;
}
