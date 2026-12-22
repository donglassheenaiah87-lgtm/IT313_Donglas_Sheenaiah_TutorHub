import { requireSupabase } from '@/services/supabase';
import type { Booking, BookingInput } from '@/types/tutoring';

export const DUPLICATE_BOOKING_MESSAGE =
  'You have already booked this tutoring session.';

type PostgrestLikeError = {
  code?: string;
  message?: string;
};

function isDuplicateError(error: PostgrestLikeError): boolean {
  if (error.code === '23505') {
    return true;
  }
  const msg = (error.message ?? '').toLowerCase();
  return msg.includes('duplicate key') || msg.includes('unique constraint');
}

/**
 * Fetches bookings for the currently signed-in student.
 * Intentionally contains NO user_id filter: Supabase Row Level Security (RLS)
 * enforces `auth.uid() = user_id` on the database side (F17).
 */
export async function fetchBookings(): Promise<Booking[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('bookings')
    .select(
      'id, user_id, session_id, student_id, topic, checked_in, created_at',
    )
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message || 'Unable to load your bookings.');
  }

  return (data ?? []) as Booking[];
}

export async function createBooking(input: BookingInput): Promise<Booking> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('bookings')
    .insert({
      session_id: input.session_id,
      student_id: input.student_id.trim(),
      topic: input.topic.trim(),
    })
    .select(
      'id, user_id, session_id, student_id, topic, checked_in, created_at',
    )
    .single();

  if (error) {
    if (isDuplicateError(error)) {
      throw new Error(DUPLICATE_BOOKING_MESSAGE);
    }
    throw new Error(error.message || 'Unable to book this session right now.');
  }

  return data as Booking;
}

export async function deleteBooking(bookingId: number): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('bookings')
    .delete()
    .eq('id', bookingId);

  if (error) {
    throw new Error(error.message || 'Unable to cancel this booking.');
  }
}

export async function markBookingCheckedIn(bookingId: number): Promise<Booking> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('bookings')
    .update({ checked_in: true })
    .eq('id', bookingId)
    .select(
      'id, user_id, session_id, student_id, topic, checked_in, created_at',
    )
    .single();

  if (error) {
    throw new Error(error.message || 'Unable to update check-in status.');
  }

  return data as Booking;
}
