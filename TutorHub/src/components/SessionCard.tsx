import { memo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import type { TutorSession } from '@/types/tutoring';
import { formatShortSchedule } from '@/utils/format';

export type SessionCardProps = {
  session: TutorSession;
  booked: boolean;
  checkedIn?: boolean;
  conflict?: boolean;
  onPress: (sessionId: number) => void;
};

function SessionCardComponent({
  session,
  booked,
  checkedIn = false,
  conflict = false,
  onPress,
}: SessionCardProps) {
  const { colors } = useTheme();
  const initial = session.subject.trim().charAt(0).toUpperCase() || '?';
  const schedule = formatShortSchedule(session.day, session.start_time);

  return (
    <Pressable
      onPress={() => onPress(session.id)}
      accessibilityRole="button"
      accessibilityLabel={`${session.subject}, ${session.category}, ${schedule}`}
      testID={`session-card-${session.id}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          shadowColor: colors.shadowColor,
        },
        pressed && [styles.cardPressed, { backgroundColor: colors.surfaceMuted }],
      ]}
    >
      <View style={styles.row}>
        <View
          style={[styles.avatar, { backgroundColor: session.color }]}
          accessible={false}
        >
          <Text style={styles.avatarText}>{initial}</Text>
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text
              style={[styles.subject, { color: colors.text }]}
              numberOfLines={1}
            >
              {session.subject}
            </Text>

            <View style={styles.badges}>
              {checkedIn ? (
                <View
                  style={[styles.badge, { backgroundColor: colors.successBg }]}
                >
                  <Text
                    style={[styles.badgeText, { color: colors.successText }]}
                  >
                    Checked in
                  </Text>
                </View>
              ) : booked ? (
                <View
                  style={[styles.badge, { backgroundColor: colors.warningBg }]}
                >
                  <Text
                    style={[styles.badgeText, { color: colors.warningText }]}
                  >
                    Booked
                  </Text>
                </View>
              ) : null}

              {!booked && conflict ? (
                <View
                  style={[styles.badge, { backgroundColor: colors.dangerBg }]}
                >
                  <Text style={[styles.badgeText, { color: colors.danger }]}>
                    Conflict
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          <Text
            style={[styles.meta, { color: colors.textSecondary }]}
            numberOfLines={1}
          >
            {session.category} · {schedule}
          </Text>

          <Text
            style={[styles.tutor, { color: colors.textMuted }]}
            numberOfLines={1}
          >
            {session.tutor}
          </Text>

          <Text
            style={[styles.description, { color: colors.textSecondary }]}
            numberOfLines={2}
          >
            {session.description}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export const SessionCard = memo(SessionCardComponent);

const cardShadow = Platform.select({
  ios: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  android: {
    elevation: 2,
  },
  default: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
});

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 6,
    ...cardShadow,
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '700',
  },
  content: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  subject: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  meta: {
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 1,
  },
  tutor: {
    fontSize: 12,
    marginTop: 1,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
});
