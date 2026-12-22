import { useMutation, useQueryClient } from '@tanstack/react-query';
import { BOOKINGS_QUERY_KEY } from '@/hooks/useBookings';
import {
  createBooking,
  deleteBooking,
  markBookingCheckedIn,
} from '@/services/bookingsApi';
import type { Booking, BookingInput } from '@/types/tutoring';

export function useBookSession() {
  const queryClient = useQueryClient();

  return useMutation<Booking, Error, BookingInput>({
    mutationFn: createBooking,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: BOOKINGS_QUERY_KEY });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, number>({
    mutationFn: deleteBooking,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: BOOKINGS_QUERY_KEY });
    },
  });
}

export function useCheckInBooking() {
  const queryClient = useQueryClient();

  return useMutation<Booking, Error, number>({
    mutationFn: markBookingCheckedIn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: BOOKINGS_QUERY_KEY });
    },
  });
}
