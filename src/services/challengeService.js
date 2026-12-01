import { supabase } from './supabase';

export async function getTodayChallenge() {
  const { data, error } = await supabase
    .from('daily_challenges')
    .select('id, challenge_date, title, scenario, question, options, explanation, points')
    .eq('is_active', true)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getChallengeAttempt(userId, challengeId) {
  const { data, error } = await supabase
    .from('daily_challenge_attempts')
    .select('selected_option, is_correct, points_awarded, attempted_at')
    .eq('user_id', userId)
    .eq('challenge_id', challengeId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function submitChallengeAnswer(challengeId, selectedOption) {
  const { data, error } = await supabase.rpc(
    'submit_daily_challenge_answer',
    {
      p_challenge_id: challengeId,
      p_selected_option: selectedOption,
    }
  );

  if (error) throw error;
  return Array.isArray(data) ? data[0] : data;
}
