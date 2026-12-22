import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useMemo } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  type ListRenderItem,
} from 'react-native';
import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';
import { useTheme } from '@/context/ThemeContext';
import { useCancelBooking } from '@/hooks/useBookSession';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import type { AppStackParamList, AppTabParamList } from '@/navigation/types';
import type { Booking, TutorSession } from '@/types/tutoring';

type Props = CompositeScreenProps<
  BottomTabScreenProps<AppTabParamList, 'MyBookings'>,
  NativeStackScreenProps<AppStackParamList>
>;

type BookingWithSession = {
  booking: Booking;
  session: TutorSession;
};

export function MyBookingsScreen({ navigation }: Props) {
  const { colors } = useTheme();

  const {
    data: bookings = [],
    isLoading: loadingBookings,
    isError: isBookingsError,
    error: bookingsError,
    isRefetching: refetchingBookings,
    refetch: refetchBookings,
  } = useBookings();

  const {
    data: sessions = [],
    isLoading: loadingSessions,
    refetch: refetchSessions,
  } = useSessions();

  const cancelMutation = useCancelBooking();

  const items = useMemo<BookingWithSession[]>(() => {
    const sessionById = new Map<number, TutorSession>();
    for (const session of sessions) {
      sessionById.set(session.id, session);
    }

    const joined: BookingWithSession[] = [];
    for (const booking of bookings) {
      const session = sessionById.get(booking.session_id);
      if (session) {
        joined.push({ booking, session });
      }
    }
    return joined;
  }, [bookings, sessions]);

  const handlePressSession = useCallback(
    (sessionId: number) => {
      navigation.navigate('SessionDetails', { sessionId });
    },
    [navigation],
  );

  const handleCancel = useCallback(
    (item: BookingWithSession) => {
      Alert.alert(
        'Cancel booking?',
        `Remove your booking for ${item.session.subject}?`,
        [
          { text: 'Keep booking', style: 'cancel' },
          {
            text: 'Cancel booking',
            style: 'destructive',
            onPress: () => {
              void cancelMutation.mutateAsync(item.booking.id).catch((err) => {
                Alert.alert(
                  'Could not cancel',
                  err instanceof Error ? err.message : 'Please try again.',
                );
              });
            },
          },
        ],
      );
    },
    [cancelMutation],
  );

  const handleRefresh = useCallback(() => {
    void refetchBookings();
    void refetchSessions();
  }, [refetchBookings, refetchSessions]);

  const keyExtractor = useCallback(
    (item: BookingWithSession) => String(item.booking.id),
    [],
  );

  const renderItem = useCallback<ListRenderItem<BookingWithSession>>(
    ({ item }) => (
      <View style={styles.itemWrap}>
        <SessionCard
          session={item.session}
          booked={true}
          checkedIn={item.booking.checked_in}
          onPress={handlePressSession}
        />
        <View
          style={[
            styles.itemFooter,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.footerCopy}>
            <Text
              style={[styles.footerText, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              Topic: {item.booking.topic}
            </Text>
          </View>
          <Pressable
            onPress={() => handleCancel(item)}
            disabled={cancelMutation.isPending}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.cancelLink,
              pressed && styles.cancelPressed,
            ]}
          >
            <Text style={[styles.cancelText, { color: colors.danger }]}>
              Cancel
            </Text>
          </Pressable>
        </View>
      </View>
    ),
    [colors, handlePressSession, handleCancel, cancelMutation.isPending],
  );

  if (loadingBookings || loadingSessions) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView kind="loading" message="Loading your bookings..." />
      </View>
    );
  }

  if (isBookingsError) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView
          kind="error"
          title="Unable to load bookings"
          message={
            bookingsError?.message ||
            'Check your internet connection and try again.'
          }
          onRetry={() => void refetchBookings()}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={items}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListEmptyComponent={
          <StatusView
            kind="empty"
            iconName="bookmark-outline"
            title="No bookings yet"
            message="Browse tutoring sessions and book one to see it here."
            actionLabel="Browse sessions"
            onAction={() => navigation.navigate('Tabs', { screen: 'Sessions' })}
          />
        }
        ListFooterComponent={
          items.length > 0 ? (
            <Text style={[styles.rlsNote, { color: colors.textMuted }]}>
              Only your own bookings appear here (RLS).
            </Text>
          ) : undefined
        }
        contentContainerStyle={
          items.length === 0 ? styles.emptyList : styles.listContent
        }
        refreshControl={
          <RefreshControl
            refreshing={refetchingBookings}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingTop: 10,
    paddingBottom: 28,
  },
  emptyList: {
    flexGrow: 1,
  },
  itemWrap: {
    marginBottom: 4,
  },
  itemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 22,
    marginTop: -6,
    marginBottom: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    borderWidth: 1,
    borderTopWidth: 0,
  },
  footerCopy: {
    flex: 1,
    marginRight: 10,
  },
  footerText: {
    fontSize: 12.5,
  },
  cancelLink: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  cancelPressed: {
    opacity: 0.65,
  },
  cancelText: {
    fontSize: 13,
    fontWeight: '700',
  },
  rlsNote: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 16,
    paddingHorizontal: 20,
  },
});
