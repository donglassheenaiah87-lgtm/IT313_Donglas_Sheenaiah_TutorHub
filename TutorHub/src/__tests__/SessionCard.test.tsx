import { fireEvent, render, screen } from '@testing-library/react-native';
import { SessionCard } from '@/components/SessionCard';
import { ThemeProvider } from '@/context/ThemeContext';
import { STARTER_SESSIONS } from '@/data/sessions';

const sampleSession = STARTER_SESSIONS[0];

describe('SessionCard', () => {
  it('renders subject, initial letter, category, tutor, schedule, and description', async () => {
    await render(
      <ThemeProvider>
        <SessionCard
          session={sampleSession}
          booked={false}
          onPress={jest.fn()}
        />
      </ThemeProvider>,
    );

    expect(screen.getByText('D')).toBeTruthy();
    expect(screen.getByText('Data Structures')).toBeTruthy();
    expect(screen.getByText('Programming · Mon 3:00 PM')).toBeTruthy();
    expect(screen.getByText('Ana Cruz, BSIT 4')).toBeTruthy();
    expect(screen.getByText(sampleSession.description)).toBeTruthy();
    expect(screen.queryByText('Booked')).toBeNull();
  });

  it('shows Booked badge when booked and triggers onPress with session id', async () => {
    const onPress = jest.fn();
    await render(
      <ThemeProvider>
        <SessionCard
          session={sampleSession}
          booked={true}
          onPress={onPress}
        />
      </ThemeProvider>,
    );

    expect(screen.getByText('Booked')).toBeTruthy();

    await fireEvent.press(screen.getByTestId(`session-card-${sampleSession.id}`));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledWith(sampleSession.id);
  });

  it('shows Conflict badge when unbooked session has a schedule conflict', async () => {
    await render(
      <ThemeProvider>
        <SessionCard
          session={sampleSession}
          booked={false}
          conflict={true}
          onPress={jest.fn()}
        />
      </ThemeProvider>,
    );

    expect(screen.getByText('Conflict')).toBeTruthy();
  });
});
