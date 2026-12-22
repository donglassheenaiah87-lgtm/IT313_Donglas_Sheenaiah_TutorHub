import { useQuery } from '@tanstack/react-query';
import { fetchSessions } from '@/services/sessionsApi';
import type { TutorSession } from '@/types/tutoring';

export const SESSIONS_QUERY_KEY = ['sessions'] as const;

export function useSessions() {
  return useQuery<TutorSession[], Error>({
    queryKey: SESSIONS_QUERY_KEY,
    queryFn: fetchSessions,
    staleTime: 1000 * 60 * 5,
  });
}
