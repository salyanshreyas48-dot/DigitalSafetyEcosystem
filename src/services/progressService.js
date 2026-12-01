import { supabase } from './supabase';

export async function getMyProgressSummary() {
  const { data, error } = await supabase.rpc(
    'get_my_progress_summary'
  );

  if (error) throw error;

  return {
    lessonsCompleted: Number(data.lessons_completed ?? 0),
    challengeAttempts: Number(data.challenge_attempts ?? 0),
    correctChallenges: Number(data.correct_challenges ?? 0),
    assessmentAttempts: Number(data.assessment_attempts ?? 0),
    averageAssessmentPercentage:
      data.average_assessment_percentage === null
        ? null
        : Number(data.average_assessment_percentage),
    assessmentsPassed: Number(data.assessments_passed ?? 0),
    achievementsUnlocked: Number(data.achievements_unlocked ?? 0),
    activityLast7Days: Number(data.activity_last_7_days ?? 0),
    activityLast30Days: Number(data.activity_last_30_days ?? 0),
    pointsLast30Days: Number(data.points_last_30_days ?? 0),
  };
}

export async function getMyWeeklyActivity() {
  const { data, error } = await supabase.rpc(
    'get_my_weekly_activity'
  );

  if (error) throw error;

  return (data ?? []).map((day) => ({
    date: day.activity_date,
    activityCount: Number(day.activity_count ?? 0),
    pointsEarned: Number(day.points_earned ?? 0),
  }));
}

export async function getMyMonthlyActivity() {
  const { data, error } = await supabase.rpc(
    'get_my_monthly_activity'
  );

  if (error) throw error;

  return (data ?? []).map((day) => ({
    date: day.activity_date,
    activityCount: Number(day.activity_count ?? 0),
    pointsEarned: Number(day.points_earned ?? 0),
  }));
}
