import { supabase } from "./supabase";

// Register a new user
export async function registerUser({ username, email, password, age }) {
  const cleanUsername = username.trim();
  const cleanEmail = email.trim();

  if (!cleanUsername || !cleanEmail || !password) {
    throw new Error("Please complete all required fields.");
  }

  const numericAge = Number(age);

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

// Sign in an existing user
export async function loginUser({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) throw error;

  return data;
}

// Sign out
export async function logoutUser() {
  const { error } = await supabase.auth.signOut();

  if (error) throw error;
}

// Get the currently logged-in user's profile
export async function getUserProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) throw error;

  return data;
}
