import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useLayoutEffect, useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusView } from '@/components/StatusView';
import { useTheme } from '@/context/ThemeContext';
import {
  useCancelBooking,
  useCheckInBooking,
} from '@/hooks/useBookSession';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import type { AppStackParamList } from '@/navigation/types';
import {
  cancelSessionReminder,
  DEFAULT_REMINDER_DELAY_SECONDS,
  getCurrentLocation,
  scheduleSessionReminder,
} from '@/services/device';
import { useProfileStore } from '@/store/useProfileStore';
import { distanceM } from '@/utils/distance';
import { formatDistance, formatSchedule } from '@/utils/format';
import { hasConflict } from '@/utils/hasConflict';

type Props = NativeStackScreenProps<AppStackParamList, 'SessionDetails'>;

const CHECK_IN_RADIUS_METERS = 200;

export function SessionDetailsScreen({ navigation, route }: Props) {
  const { sessionId } = route.params;
  const { colors } = useTheme();

  const { data: sessions = [], isLoading, isError, refetch } = useSessions();
  const { data: bookings = [] } = useBookings();

  const cancelMutation = useCancelBooking();
  const checkInMutation = useCheckInBooking();

  const reminderId = useProfileStore(
    (state) => state.reminderIds[String(sessionId)] ?? null,
  );
  const setReminderId = useProfileStore((state) => state.setReminderId);

  const [checkingIn, setCheckingIn] = useState(false);
  const [checkInMessage, setCheckInMessage] = useState<{
    kind: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);

  const [reminderBusy, setReminderBusy] = useState(false);
  const [reminderMessage, setReminderMessage] = useState<{
    kind: 'info' | 'warning';
    text: string;
  } | null>(null);

  const session = useMemo(
    () => sessions.find((item) => item.id === sessionId) ?? null,
    [sessions, sessionId],
  );

  const booking = useMemo(
    () => bookings.find((item) => item.session_id === sessionId) ?? null,
    [bookings, sessionId],
  );

  const conflictSession = useMemo(() => {
    if (!session || booking) {
      return null;
    }
    const bookedSessionIds = new Set(bookings.map((item) => item.session_id));
    const bookedSessions = sessions.filter((item) =>
      bookedSessionIds.has(item.id),
    );
    return hasConflict(session, bookedSessions);
  }, [session, booking, bookings, sessions]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: session?.subject ?? 'Session Details',
    });
  }, [navigation, session?.subject]);

  const showOpenSettingsAlert = (permissionName: string) => {
    Alert.alert(
      `${permissionName} permission blocked`,
      `Please allow ${permissionName.toLowerCase()} access in your device settings to use this feature.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: () => void Linking.openSettings() },
      ],
    );
  };

  const handleCheckIn = async () => {
    if (!session || !booking || booking.checked_in) {
      return;
    }

    setCheckingIn(true);
    setCheckInMessage(null);
    try {
      const result = await getCurrentLocation();

      if (result.status === 'denied') {
        setCheckInMessage({
          kind: 'warning',
          text: 'Location permission is required to verify you are near the tutoring room.',
        });
        return;
      }

      if (result.status === 'blocked') {
        setCheckInMessage({
          kind: 'warning',
          text: 'Location permission is blocked. Open Settings to allow it.',
        });
        showOpenSettingsAlert('Location');
        return;
      }

      if (result.status === 'error') {
        setCheckInMessage({ kind: 'error', text: result.message });
        return;
      }

      const meters = distanceM(
        result.latitude,
        result.longitude,
        session.lat,
        session.lng,
      );

      if (meters > CHECK_IN_RADIUS_METERS) {
        setCheckInMessage({
          kind: 'warning',
          text: `You are ${formatDistance(meters)} away. Move within ${CHECK_IN_RADIUS_METERS} m of ${session.room} to check in.`,
        });
        return;
      }

      await checkInMutation.mutateAsync(booking.id);
      setCheckInMessage({
        kind: 'success',
        text: `Checked in! You are ${formatDistance(meters)} from ${session.room}.`,
      });
    } catch (error) {
      setCheckInMessage({
        kind: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Unable to check in right now.',
      });
    } finally {
      setCheckingIn(false);
    }
  };

  const handleToggleReminder = async () => {
    if (!session) {
      return;
    }

    setReminderBusy(true);
    setReminderMessage(null);
    try {
      if (reminderId) {
        await cancelSessionReminder(reminderId);
        setReminderId(session.id, null);
        setReminderMessage({
          kind: 'info',
          text: 'Reminder cancelled.',
        });
        return;
      }

      const result = await scheduleSessionReminder(
        session.subject,
        session.room,
        DEFAULT_REMINDER_DELAY_SECONDS,
      );

      if (result.status === 'denied') {
        setReminderMessage({
          kind: 'warning',
          text: 'Notification permission was denied. Allow notifications to set a reminder.',
        });
        return;
      }

      if (result.status === 'blocked') {
        setReminderMessage({
          kind: 'warning',
          text: 'Notifications are blocked. Open Settings to allow reminders.',
        });
        showOpenSettingsAlert('Notification');
        return;
      }

      setReminderId(session.id, result.notificationId);
      setReminderMessage({
        kind: 'info',
        text: `Reminder set! You will be notified in ${DEFAULT_REMINDER_DELAY_SECONDS} seconds for testing. Tap again to cancel.`,
      });
    } catch (err) {
      if (__DEV__) {
        console.warn('Reminder error:', err);
      }
      setReminderMessage({
        kind: 'warning',
        text: 'Could not update the reminder on this device.',
      });
    } finally {
      setReminderBusy(false);
    }
  };

  const handleCancelBooking = () => {
    if (!booking || !session) {
      return;
    }

    Alert.alert(
      'Cancel booking?',
      `Are you sure you want to cancel your spot in ${session.subject}?`,
      [
        { text: 'Keep booking', style: 'cancel' },
        {
          text: 'Cancel booking',
          style: 'destructive',
          onPress: () => {
            void cancelMutation.mutateAsync(booking.id).then(
              () => {
                setCheckInMessage(null);
              },
              (err: unknown) => {
                Alert.alert(
                  'Could not cancel',
                  err instanceof Error
                    ? err.message
                    : 'Please try again.',
                );
              },
            );
          },
        },
      ],
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView kind="loading" message="Loading session details..." />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView
          kind="error"
          message="Could not load session details."
          onRetry={() => void refetch()}
        />
      </View>
    );
  }

  if (!session) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView
          kind="empty"
          title="Session not found"
          message="This tutoring session may have been removed."
          actionLabel="Go back"
          onAction={() => navigation.goBack()}
        />
      </View>
    );
  }

  const initial = session.subject.trim().charAt(0).toUpperCase() || '?';
  const schedule = formatSchedule(
    session.day,
    session.start_time,
    session.end_time,
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={[styles.heroBanner, { backgroundColor: session.color }]}>
        <View style={styles.heroCircle}>
          <Text style={[styles.heroInitial, { color: session.color }]}>
            {initial}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.headerRow}>
          <Text style={[styles.subject, { color: colors.text }]}>
            {session.subject}
          </Text>
          {booking?.checked_in ? (
            <View style={[styles.badge, { backgroundColor: colors.successBg }]}>
              <Text style={[styles.badgeText, { color: colors.successText }]}>
                Checked in
              </Text>
            </View>
          ) : booking ? (
            <View style={[styles.badge, { backgroundColor: colors.warningBg }]}>
              <Text style={[styles.badgeText, { color: colors.warningText }]}>
                Booked
              </Text>
            </View>
          ) : null}
        </View>

        <Text style={[styles.submeta, { color: colors.textMuted }]}>
          {session.category} · {session.seats}{' '}
          {session.seats === 1 ? 'seat' : 'seats'}
        </Text>

        <Text style={[styles.description, { color: colors.textSecondary }]}>
          {session.description}
        </Text>

        <View
          style={[styles.divider, { backgroundColor: colors.border }]}
        />

        <View style={styles.infoRow}>
          <Ionicons name="person-outline" size={18} color={colors.primary} />
          <View style={styles.infoTextWrap}>
            <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
              Tutor
            </Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              {session.tutor}
            </Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="time-outline" size={18} color={colors.primary} />
          <View style={styles.infoTextWrap}>
            <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
              Schedule
            </Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              {schedule}
            </Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={18} color={colors.primary} />
          <View style={styles.infoTextWrap}>
            <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
              Room
            </Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              {session.room}
            </Text>
          </View>
        </View>
      </View>

      {booking ? (
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.bookedHeading, { color: colors.primary }]}>
            You booked this session.
          </Text>
          <Text style={[styles.bookingDetail, { color: colors.textSecondary }]}>
            Student ID: {booking.student_id}
          </Text>
          <Text style={[styles.bookingDetail, { color: colors.textSecondary }]}>
            Topic: {booking.topic}
          </Text>

          <View style={styles.actionRow}>
            <PrimaryButton
              title={booking.checked_in ? 'Checked in' : 'Check in'}
              onPress={() => void handleCheckIn()}
              loading={checkingIn || checkInMutation.isPending}
              disabled={booking.checked_in || checkingIn || checkInMutation.isPending}
              variant={booking.checked_in ? 'secondary' : 'primary'}
              style={styles.flexButton}
            />
            <PrimaryButton
              title={reminderId ? 'Cancel reminder' : 'Remind me'}
              onPress={() => void handleToggleReminder()}
              loading={reminderBusy}
              disabled={reminderBusy}
              variant={reminderId ? 'secondary' : 'warning'}
              style={styles.flexButton}
            />
          </View>

          {checkInMessage ? (
            <View
              style={[
                styles.feedbackBox,
                {
                  backgroundColor:
                    checkInMessage.kind === 'success'
                      ? colors.successBg
                      : checkInMessage.kind === 'warning'
                        ? colors.warningBg
                        : colors.dangerBg,
                  borderColor:
                    checkInMessage.kind === 'success'
                      ? colors.success
                      : checkInMessage.kind === 'warning'
                        ? colors.warningBorder
                        : colors.dangerBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.feedbackText,
                  {
                    color:
                      checkInMessage.kind === 'success'
                        ? colors.successText
                        : checkInMessage.kind === 'warning'
                          ? colors.warningText
                          : colors.danger,
                  },
                ]}
              >
                {checkInMessage.text}
              </Text>
            </View>
          ) : null}

          {reminderMessage ? (
            <View
              style={[
                styles.feedbackBox,
                {
                  backgroundColor:
                    reminderMessage.kind === 'info'
                      ? colors.infoBg
                      : colors.warningBg,
                  borderColor:
                    reminderMessage.kind === 'info'
                      ? colors.info
                      : colors.warningBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.feedbackText,
                  {
                    color:
                      reminderMessage.kind === 'info'
                        ? colors.infoText
                        : colors.warningText,
                  },
                ]}
              >
                {reminderMessage.text}
              </Text>
            </View>
          ) : null}

          <PrimaryButton
            title="Cancel booking"
            variant="outline"
            onPress={handleCancelBooking}
            loading={cancelMutation.isPending}
            disabled={cancelMutation.isPending}
            style={styles.cancelButton}
          />
        </View>
      ) : (
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          {conflictSession ? (
            <View
              style={[
                styles.conflictBox,
                {
                  backgroundColor: colors.warningBg,
                  borderColor: colors.warningBorder,
                },
              ]}
            >
              <Ionicons
                name="alert-circle-outline"
                size={20}
                color={colors.warningText}
              />
              <View style={styles.conflictTextWrap}>
                <Text
                  style={[styles.conflictTitle, { color: colors.warningText }]}
                >
                  Schedule conflict
                </Text>
                <Text
                  style={[styles.conflictBody, { color: colors.warningText }]}
                >
                  Overlaps with {conflictSession.subject} (
                  {formatSchedule(
                    conflictSession.day,
                    conflictSession.start_time,
                    conflictSession.end_time,
                  )}
                  ).
                </Text>
              </View>
            </View>
          ) : null}

          <PrimaryButton
            title={conflictSession ? 'Book anyway' : 'Book session'}
            variant={conflictSession ? 'warning' : 'primary'}
            onPress={() =>
              navigation.navigate('BookSession', { sessionId: session.id })
            }
          />

          <PrimaryButton
            title={reminderId ? 'Cancel reminder' : 'Remind me'}
            variant="secondary"
            onPress={() => void handleToggleReminder()}
            loading={reminderBusy}
            disabled={reminderBusy}
            style={styles.secondaryAction}
          />

          {reminderMessage ? (
            <View
              style={[
                styles.feedbackBox,
                {
                  backgroundColor:
                    reminderMessage.kind === 'info'
                      ? colors.infoBg
                      : colors.warningBg,
                  borderColor:
                    reminderMessage.kind === 'info'
                      ? colors.info
                      : colors.warningBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.feedbackText,
                  {
                    color:
                      reminderMessage.kind === 'info'
                        ? colors.infoText
                        : colors.warningText,
                  },
                ]}
              >
                {reminderMessage.text}
              </Text>
            </View>
          ) : null}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  heroBanner: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroInitial: {
    fontSize: 32,
    fontWeight: '800',
  },
  sectionCard: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 14,
    borderWidth: 1,
    padding: 18,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  subject: {
    flex: 1,
    fontSize: 22,
    fontWeight: '800',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  submeta: {
    fontSize: 13.5,
    fontWeight: '600',
    marginTop: 4,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
  },
  divider: {
    height: 1,
    marginVertical: 14,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 12,
  },
  infoTextWrap: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  infoValue: {
    fontSize: 14.5,
    fontWeight: '600',
    marginTop: 1,
  },
  bookedHeading: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
  },
  bookingDetail: {
    fontSize: 13.5,
    marginBottom: 3,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  flexButton: {
    flex: 1,
  },
  feedbackBox: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 11,
    marginTop: 12,
  },
  feedbackText: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  cancelButton: {
    marginTop: 14,
  },
  secondaryAction: {
    marginTop: 10,
  },
  conflictBox: {
    flexDirection: 'row',
    gap: 10,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  conflictTextWrap: {
    flex: 1,
  },
  conflictTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    marginBottom: 2,
  },
  conflictBody: {
    fontSize: 13,
    lineHeight: 18,
  },
});
