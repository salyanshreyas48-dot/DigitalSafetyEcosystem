import { supabase } from './supabase';

export async function getLessonCompletions(userId) {
  const { data, error } = await supabase
    .from('lesson_completions')
    .select('lesson_id, track_id, completed_at')
    .eq('user_id', userId);

  if (error) throw error;
  return data ?? [];
}

export async function completeLesson(userId, lessonId, trackId) {
  const { error } = await supabase
    .from('lesson_completions')
    .insert({
      user_id: userId,
      lesson_id: lessonId,
      track_id: trackId,
    });

  if (error && error.code !== '23505') throw error;
}

export async function uncompleteLesson(userId, lessonId) {
  const { error } = await supabase
    .from('lesson_completions')
    .delete()
    .eq('user_id', userId)
    .eq('lesson_id', lessonId);

  if (error) throw error;
}
