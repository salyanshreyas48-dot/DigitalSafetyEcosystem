import { supabase } from './supabase';

export async function getCurrentAssessment() {
  const { data, error } = await supabase
    .from('weekly_assessments')
    .select('id, week_start, title, description')
    .eq('is_active', true)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getAssessmentQuestions(assessmentId) {
  const { data, error } = await supabase
    .from('assessment_questions')
    .select('id, question_text, options, points, sort_order')
    .eq('assessment_id', assessmentId)
    .order('sort_order');

  if (error) throw error;
  return data ?? [];
}

export async function getAssessmentAttempt(userId, assessmentId) {
  const { data, error } = await supabase
    .from('assessment_attempts')
    .select('score, max_score, percentage, passed, review, submitted_at')
    .eq('user_id', userId)
    .eq('assessment_id', assessmentId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function submitAssessment(assessmentId, answers) {
  const { data, error } = await supabase.rpc(
    'submit_weekly_assessment',
    {
      p_assessment_id: assessmentId,
      p_answers: answers,
    }
  );

  if (error) throw error;
  return data;
}
