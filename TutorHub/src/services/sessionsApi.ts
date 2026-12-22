import { requireSupabase } from '@/services/supabase';
import type { TutorSession } from '@/types/tutoring';

export async function fetchSessions(): Promise<TutorSession[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('sessions')
    .select(
      'id, subject, tutor, category, description, day, start_time, end_time, room, lat, lng, seats, color',
    )
    .order('id', { ascending: true });

  if (error) {
    throw new Error(error.message || 'Unable to load tutoring sessions.');
  }

  return (data ?? []) as TutorSession[];
}
