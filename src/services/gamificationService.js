import { supabase } from "./supabase";
import { getAchievementOverview } from "./achievementService";

export async function getGamificationStats() {
  const [
    { data: events, error: eventsError },
    { data: streaks, error: streakError },
    achievements,
  ] = await Promise.all([
    supabase.from("learning_events").select("event_type, points, occurred_at"),

    supabase.rpc("get_my_learning_streak"),

    getAchievementOverview(),
  ]);

  if (eventsError) throw eventsError;
  if (streakError) throw streakError;

  const activities = events ?? [];

  const activityPoints = activities.reduce(
    (total, event) => total + event.points,
    0,
  );

  const achievementPoints = achievements
    .filter((achievement) => achievement.unlocked)
    .reduce((total, achievement) => total + achievement.reward_points, 0);

  const breakdown = {
    lesson: 0,
    daily_challenge: 0,
    weekly_assessment: 0,
    achievement_rewards: achievementPoints,
  };

  activities.forEach((event) => {
    if (Object.hasOwn(breakdown, event.event_type)) {
      breakdown[event.event_type] += event.points;
    }
  });

  const streak = Array.isArray(streaks) ? streaks[0] : streaks;

  return {
    totalPoints: activityPoints + achievementPoints,
    activityPoints,
    achievementPoints,
    currentStreak: streak?.current_streak ?? 0,
    longestStreak: streak?.longest_streak ?? 0,
    breakdown,
  };
}
