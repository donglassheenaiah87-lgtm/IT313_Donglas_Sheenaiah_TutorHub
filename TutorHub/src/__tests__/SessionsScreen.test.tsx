import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { ThemeProvider } from '@/context/ThemeContext';
import { STARTER_SESSIONS } from '@/data/sessions';
import { SessionsScreen } from '@/screens/SessionsScreen';
import { fetchSessions } from '@/services/sessionsApi';
import { useFilterStore } from '@/store/useFilterStore';

jest.mock('@/services/sessionsApi', () => ({
  fetchSessions: jest.fn(),
}));

jest.mock('@/hooks/useBookings', () => ({
  BOOKINGS_QUERY_KEY: ['bookings'],
  useBookings: () => ({
    data: [],
    isLoading: false,
    isError: false,
    refetch: jest.fn(),
  }),
}));

const mockedFetchSessions = jest.mocked(fetchSessions);

async function renderSessionsScreen() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  const navigation = {
    navigate: jest.fn(),
  } as unknown as Parameters<typeof SessionsScreen>[0]['navigation'];

  const route = {
    key: 'Sessions-test',
    name: 'Sessions',
    params: undefined,
  } as Parameters<typeof SessionsScreen>[0]['route'];

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>{children}</ThemeProvider>
      </QueryClientProvider>
    );
  }

  return await render(<SessionsScreen navigation={navigation} route={route} />, {
    wrapper: Wrapper,
  });
}

describe('SessionsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useFilterStore.getState().clearFilters();
  });

  it('displays sessions loaded from the mocked service and handles empty search', async () => {
    mockedFetchSessions.mockResolvedValueOnce([...STARTER_SESSIONS]);

    await renderSessionsScreen();

    expect(await screen.findByText('Data Structures')).toBeTruthy();
    expect(screen.getByText('Calculus 1')).toBeTruthy();
    expect(screen.getByText('8 sessions this week')).toBeTruthy();

    await fireEvent.changeText(
      screen.getByTestId('sessions-search-input'),
      'nonexistent-subject',
    );
    expect(screen.getByText('No sessions match your search.')).toBeTruthy();
  });

  it('shows an error view with Retry when the mocked service fails', async () => {
    mockedFetchSessions
      .mockRejectedValueOnce(new Error('Network unavailable'))
      .mockResolvedValueOnce([STARTER_SESSIONS[0]]);

    await renderSessionsScreen();

    expect(await screen.findByText('Unable to load sessions')).toBeTruthy();
    expect(screen.getByText('Network unavailable')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Retry' }));

    await waitFor(() => {
      expect(screen.getByText('Data Structures')).toBeTruthy();
    });
  });
});
