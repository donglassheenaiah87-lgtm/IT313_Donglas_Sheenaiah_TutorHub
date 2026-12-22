import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useLayoutEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusView } from '@/components/StatusView';
import { useTheme } from '@/context/ThemeContext';
import { useBookSession } from '@/hooks/useBookSession';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import type { AppStackParamList } from '@/navigation/types';
import {
  formatSchedule,
  validateStudentId,
  validateTopic,
} from '@/utils/format';
import { hasConflict } from '@/utils/hasConflict';

type Props = NativeStackScreenProps<AppStackParamList, 'BookSession'>;

export function BookSessionScreen({ navigation, route }: Props) {
  const { sessionId } = route.params;
  const { colors } = useTheme();

  const { data: sessions = [], isLoading } = useSessions();
  const { data: bookings = [] } = useBookings();
  const bookMutation = useBookSession();

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [studentIdError, setStudentIdError] = useState<string | null>(null);
  const [topicError, setTopicError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const session = useMemo(
    () => sessions.find((item) => item.id === sessionId) ?? null,
    [sessions, sessionId],
  );

  const conflictSession = useMemo(() => {
    if (!session) {
      return null;
    }
    const bookedIds = new Set(bookings.map((item) => item.session_id));
    const bookedSessions = sessions.filter((item) => bookedIds.has(item.id));
    return hasConflict(session, bookedSessions);
  }, [session, bookings, sessions]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: session ? `Book ${session.subject}` : 'Book Session',
    });
  }, [navigation, session]);

  const handleSubmit = async () => {
    if (!session) {
      return;
    }

    setStudentIdError(null);
    setTopicError(null);
    setSubmitError(null);

    let hasError = false;
    if (!validateStudentId(studentId)) {
      setStudentIdError('A student ID has exactly 10 digits.');
      hasError = true;
    }
    if (!validateTopic(topic)) {
      setTopicError('Describe the topic in at least 5 characters.');
      hasError = true;
    }
    if (hasError) {
      return;
    }

    try {
      await bookMutation.mutateAsync({
        session_id: session.id,
        student_id: studentId.trim(),
        topic: topic.trim(),
      });
      navigation.goBack();
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Could not complete your booking. Please try again.',
      );
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView kind="loading" message="Loading session..." />
      </View>
    );
  }

  if (!session) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView
          kind="empty"
          title="Session not found"
          message="Go back and select a tutoring session to book."
          actionLabel="Close"
          onAction={() => navigation.goBack()}
        />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.sessionSummary,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.summarySubject, { color: colors.text }]}>
            {session.subject}
          </Text>
          <Text
            style={[styles.summaryMeta, { color: colors.textSecondary }]}
          >
            {formatSchedule(
              session.day,
              session.start_time,
              session.end_time,
            )}{' '}
            · {session.room}
          </Text>
        </View>

        {conflictSession ? (
          <View
            style={[
              styles.conflictBanner,
              {
                backgroundColor: colors.warningBg,
                borderColor: colors.warningBorder,
              },
            ]}
          >
            <Ionicons
              name="warning-outline"
              size={20}
              color={colors.warningText}
            />
            <View style={styles.conflictCopy}>
              <Text
                style={[styles.conflictTitle, { color: colors.warningText }]}
              >
                Schedule conflict
              </Text>
              <Text
                style={[styles.conflictBody, { color: colors.warningText }]}
              >
                You already booked {conflictSession.subject} on{' '}
                {formatSchedule(
                  conflictSession.day,
                  conflictSession.start_time,
                  conflictSession.end_time,
                )}
                .
              </Text>
            </View>
          </View>
        ) : null}

        <View
          style={[
            styles.formCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <FormField
            label="Student ID"
            value={studentId}
            onChangeText={(text) => {
              const digitsOnly = text.replace(/[^0-9]/g, '');
              setStudentId(digitsOnly);
              if (studentIdError) setStudentIdError(null);
              if (submitError) setSubmitError(null);
            }}
            placeholder="e.g. 2023301234"
            keyboardType="number-pad"
            maxLength={10}
            error={studentIdError}
            helperText="Enter your 10-digit student ID number."
          />

          <FormField
            label="What do you need help with?"
            value={topic}
            onChangeText={(text) => {
              setTopic(text);
              if (topicError) setTopicError(null);
              if (submitError) setSubmitError(null);
            }}
            placeholder="e.g. Derivatives and chain rule practice"
            multiline
            error={topicError}
            helperText="At least 5 characters."
          />

          {submitError ? (
            <View
              style={[
                styles.errorBanner,
                {
                  backgroundColor: colors.dangerBg,
                  borderColor: colors.dangerBorder,
                },
              ]}
            >
              <Text style={[styles.errorBannerText, { color: colors.danger }]}>
                {submitError}
              </Text>
            </View>
          ) : null}

          <PrimaryButton
            title={conflictSession ? 'Book anyway' : 'Confirm booking'}
            variant={conflictSession ? 'warning' : 'primary'}
            onPress={() => void handleSubmit()}
            loading={bookMutation.isPending}
            disabled={bookMutation.isPending}
            style={styles.submitButton}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  sessionSummary: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
  },
  summarySubject: {
    fontSize: 17,
    fontWeight: '700',
  },
  summaryMeta: {
    fontSize: 13,
    marginTop: 4,
  },
  conflictBanner: {
    flexDirection: 'row',
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  conflictCopy: {
    flex: 1,
  },
  conflictTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  conflictBody: {
    fontSize: 13,
    lineHeight: 19,
  },
  formCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 18,
  },
  errorBanner: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  errorBannerText: {
    fontSize: 13,
    fontWeight: '600',
  },
  submitButton: {
    marginTop: 6,
  },
});
