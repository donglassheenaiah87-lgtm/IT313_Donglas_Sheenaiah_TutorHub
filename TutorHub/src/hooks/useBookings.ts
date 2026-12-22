import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { fetchBookings } from '@/services/bookingsApi';
import type { Booking } from '@/types/tutoring';

export const BOOKINGS_QUERY_KEY = ['bookings'] as const;

export function useBookings() {
  const { session } = useAuth();

  return useQuery<Booking[], Error>({
    queryKey: BOOKINGS_QUERY_KEY,
    queryFn: fetchBookings,
    enabled: Boolean(session),
    staleTime: 1000 * 60,
  });
}
