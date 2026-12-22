import type { FilterCategory, TutorSession } from '@/types/tutoring';

export function filterSessions(
  sessions: readonly TutorSession[],
  query: string,
  category: FilterCategory,
): TutorSession[] {
  const normalizedQuery = query.trim().toLowerCase();

  return sessions.filter((session) => {
    const matchesCategory =
      category === 'All' || session.category === category;

    if (!matchesCategory) {
      return false;
    }

    if (normalizedQuery.length === 0) {
      return true;
    }

    const subjectMatch = session.subject.toLowerCase().includes(normalizedQuery);
    const tutorMatch = session.tutor.toLowerCase().includes(normalizedQuery);
    return subjectMatch || tutorMatch;
  });
}
