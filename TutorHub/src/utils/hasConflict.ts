import type { TutorSession } from '@/types/tutoring';

/**
 * Converts a 24-hour "HH:MM" time string into minutes since midnight.
 */
export function parseTimeToMinutes(time: string): number {
  const [hoursStr, minutesStr] = time.split(':');
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    throw new Error(`Invalid time format "${time}". Expected 24-hour "HH:MM".`);
  }

  return hours * 60 + minutes;
}

/**
 * Checks whether a candidate tutoring session conflicts with any already-booked session.
 * Two sessions conflict when they occur on the same day and their time ranges overlap
 * (one starts before the other ends AND ends after the other starts).
 * Sessions that only touch at an endpoint (e.g. 13:00-14:30 and 14:30-16:00) do not conflict.
 *
 * Returns the first conflicting TutorSession, or null when there is no conflict.
 */
export function hasConflict(
  candidate: TutorSession,
  bookedSessions: readonly TutorSession[],
): TutorSession | null {
  const candidateStart = parseTimeToMinutes(candidate.start_time);
  const candidateEnd = parseTimeToMinutes(candidate.end_time);

  for (const booked of bookedSessions) {
    if (booked.id === candidate.id) {
      continue;
    }

    if (booked.day !== candidate.day) {
      continue;
    }

    const bookedStart = parseTimeToMinutes(booked.start_time);
    const bookedEnd = parseTimeToMinutes(booked.end_time);

    if (candidateStart < bookedEnd && candidateEnd > bookedStart) {
      return booked;
    }
  }

  return null;
}
