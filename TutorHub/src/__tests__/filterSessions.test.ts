import { STARTER_SESSIONS } from '@/data/sessions';
import { filterSessions } from '@/utils/filterSessions';

describe('filterSessions', () => {
  it('returns all sessions when query is empty and category is All', () => {
    const result = filterSessions(STARTER_SESSIONS, '', 'All');
    expect(result).toHaveLength(STARTER_SESSIONS.length);
  });

  it('filters by subject case-insensitively', () => {
    const result = filterSessions(STARTER_SESSIONS, 'cAlCuLuS', 'All');
    expect(result.map((s) => s.subject)).toEqual(['Calculus 1']);
  });

  it('filters by tutor name case-insensitively', () => {
    const result = filterSessions(STARTER_SESSIONS, 'ana cruz', 'All');
    expect(result.map((s) => s.subject)).toEqual(['Data Structures']);
  });

  it('combines category filter and search query', () => {
    const result = filterSessions(STARTER_SESSIONS, 'data', 'Programming');
    expect(result.map((s) => s.subject)).toEqual([
      'Data Structures',
      'Database Systems',
    ]);

    const none = filterSessions(STARTER_SESSIONS, 'data', 'Math');
    expect(none).toHaveLength(0);
  });
});
