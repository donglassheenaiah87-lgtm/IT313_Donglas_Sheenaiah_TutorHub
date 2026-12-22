import { STARTER_SESSIONS } from '@/data/sessions';
import type { TutorSession } from '@/types/tutoring';
import { hasConflict } from '@/utils/hasConflict';

const dataStructures = STARTER_SESSIONS[0]; // Mon 15:00-16:30
const calculus1 = STARTER_SESSIONS[1]; // Mon 15:30-17:00
const webDev = STARTER_SESSIONS[2]; // Tue 13:00-14:30

describe('hasConflict', () => {
  it('detects overlapping sessions on the same day', () => {
    const conflict = hasConflict(calculus1, [dataStructures]);
    expect(conflict).toEqual(dataStructures);
  });

  it('returns null when sessions only touch at the end/start time', () => {
    const touchingSession: TutorSession = {
      ...dataStructures,
      id: 99,
      subject: 'Algorithms',
      day: 'Tue',
      start_time: '14:30',
      end_time: '16:00',
    };

    expect(hasConflict(touchingSession, [webDev])).toBeNull();
  });

  it('returns null when overlapping times occur on different days', () => {
    const differentDay: TutorSession = {
      ...calculus1,
      id: 100,
      day: 'Wed',
    };

    expect(hasConflict(differentDay, [dataStructures])).toBeNull();
  });

  it('returns null when booked sessions list is empty', () => {
    expect(hasConflict(dataStructures, [])).toBeNull();
  });
});
