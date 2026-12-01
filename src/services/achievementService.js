import { supabase } from './supabase';

export async function getAchievements() {
  const { data, error } = await supabase
    .from('achievement_definitions')
    .select('achievement_key, title, description, reward_points')
    .order('reward_points');

  if (error) throw error;

  return data ?? [];
}

export async function getUserAchievements() {
  const { data, error } = await supabase
    .from('user_achievements')
    .select('achievement_key, unlocked_at');

  if (error) throw error;

  return data ?? [];
}

export async function getAchievementOverview() {
  const [definitions, unlocked] = await Promise.all([
    getAchievements(),
    getUserAchievements(),
  ]);

  const unlockedMap = new Map(
    unlocked.map((item) => [
      item.achievement_key,
      item.unlocked_at,
    ])
  );

  return definitions.map((achievement) => ({
    ...achievement,
    unlocked: unlockedMap.has(achievement.achievement_key),
    unlockedAt:
      unlockedMap.get(achievement.achievement_key) ?? null,
  }));
}
