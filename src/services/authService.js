import { supabase } from "./supabase";

// Create an account using email and password.
export async function registerUser({ username, email, password, age }) {
  const cleanUsername = username.trim();
  const cleanEmail = email.trim();
  const numericAge = Number(age);

  if (!cleanUsername || !cleanEmail || !password) {
    throw new Error("Please complete all required fields.");
  }

  if (!Number.isInteger(numericAge) || numericAge < 13 || numericAge > 120) {
    throw new Error("Age must be between 13 and 120.");
  }

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: {
        username: cleanUsername,
        age: String(numericAge),
      },
    },
  });

  if (error) throw error;
  return data;
}

// Sign in using email and password.
export async function loginUser({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) throw error;
  return data;
}

// Start Google OAuth.
export async function loginWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/dashboard`,
    },
  });

  if (error) throw error;
  return data;
}

// Send a password-reset email.
export async function requestPasswordReset(email) {
  const cleanEmail = email.trim();

  if (!cleanEmail) {
    throw new Error("Please enter your email address.");
  }

  const { data, error } = await supabase.auth.resetPasswordForEmail(
    cleanEmail,
    {
      redirectTo: `${window.location.origin}/reset-password`,
    },
  );

  if (error) throw error;
  return data;
}

// Sign out.
export async function logoutUser() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

// Get the current user's profile.
export async function getUserProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) throw error;
  return data;
}


// Update the password after a successful recovery link.
export async function updateUserPassword(password) {
  if (!password || password.length < 8) {
    throw new Error("Your password must contain at least 8 characters.");
  }

  const { data, error } = await supabase.auth.updateUser({ password });

  if (error) throw error;
  return data;
}
