import { supabase } from './supabase';

export async function getLeaderboard(period = 'weekly', category = null) {
  const { data, error } = await supabase.rpc('get_leaderboard', {
    p_period: period,
    p_category: category,
  });

  if (error) throw error;

  return data ?? [];
}

export async function getLeaderboardSettings(userId) {
  const { data, error } = await supabase
    .from('leaderboard_settings')
    .select('display_name, is_public')
    .eq('user_id', userId)
    .single();

  if (error) throw error;

  return data;
}

export async function updateLeaderboardSettings(
  userId,
  { displayName, isPublic }
) {
  const cleanName = displayName.trim();

  if (cleanName.length < 2 || cleanName.length > 24) {
    throw new Error('Display name must contain 2–24 characters.');
  }

  const { data, error } = await supabase
    .from('leaderboard_settings')
    .upsert({
      user_id: userId,
      display_name: cleanName,
      is_public: isPublic,
      updated_at: new Date().toISOString(),
    })
    .select('display_name, is_public')
    .single();

  if (error) throw error;

  return data;
}
