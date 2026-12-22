import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useMemo } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ListRenderItem,
} from 'react-native';
import { FilterChip } from '@/components/FilterChip';
import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';
import { useTheme } from '@/context/ThemeContext';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import type { AppStackParamList, AppTabParamList } from '@/navigation/types';
import { useFilterStore } from '@/store/useFilterStore';
import {
  FILTER_CATEGORIES,
  type FilterCategory,
  type TutorSession,
} from '@/types/tutoring';
import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';

type Props = CompositeScreenProps<
  BottomTabScreenProps<AppTabParamList, 'Sessions'>,
  NativeStackScreenProps<AppStackParamList>
>;

export function SessionsScreen({ navigation }: Props) {
  const { colors } = useTheme();

  // F9: Read Zustand store strictly through selectors, never the whole store.
  const searchQuery = useFilterStore((state) => state.searchQuery);
  const selectedCategory = useFilterStore((state) => state.selectedCategory);
  const setSearchQuery = useFilterStore((state) => state.setSearchQuery);
  const setSelectedCategory = useFilterStore(
    (state) => state.setSelectedCategory,
  );
  const clearFilters = useFilterStore((state) => state.clearFilters);

  const {
    data: sessions = [],
    isLoading,
    isError,
    error,
    isRefetching,
    refetch,
  } = useSessions();

  const { data: bookings = [], refetch: refetchBookings } = useBookings();

  const bookingBySessionId = useMemo(() => {
    const map = new Map<number, { checkedIn: boolean }>();
    for (const booking of bookings) {
      map.set(booking.session_id, { checkedIn: booking.checked_in });
    }
    return map;
  }, [bookings]);

  const bookedSessions = useMemo(() => {
    return sessions.filter((session) => bookingBySessionId.has(session.id));
  }, [sessions, bookingBySessionId]);

  const conflictSessionIds = useMemo(() => {
    const ids = new Set<number>();
    if (bookedSessions.length === 0) {
      return ids;
    }
    for (const candidate of sessions) {
      if (!bookingBySessionId.has(candidate.id)) {
        if (hasConflict(candidate, bookedSessions) !== null) {
          ids.add(candidate.id);
        }
      }
    }
    return ids;
  }, [sessions, bookedSessions, bookingBySessionId]);

  // F19: Memoize filtered sessions list.
  const filteredSessions = useMemo(
    () => filterSessions(sessions, searchQuery, selectedCategory),
    [sessions, searchQuery, selectedCategory],
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedCategory !== 'All';

  // F19: Stable callbacks for memoized SessionCard items.
  const handlePressSession = useCallback(
    (sessionId: number) => {
      navigation.navigate('SessionDetails', { sessionId });
    },
    [navigation],
  );

  const handleSelectCategory = useCallback(
    (category: FilterCategory) => {
      setSelectedCategory(category);
    },
    [setSelectedCategory],
  );

  const handleRefresh = useCallback(() => {
    void refetch();
    void refetchBookings();
  }, [refetch, refetchBookings]);

  const keyExtractor = useCallback(
    (item: TutorSession) => String(item.id),
    [],
  );

  const renderItem = useCallback<ListRenderItem<TutorSession>>(
    ({ item }) => {
      const bookingInfo = bookingBySessionId.get(item.id);
      return (
        <SessionCard
          session={item}
          booked={Boolean(bookingInfo)}
          checkedIn={Boolean(bookingInfo?.checkedIn)}
          conflict={conflictSessionIds.has(item.id)}
          onPress={handlePressSession}
        />
      );
    },
    [bookingBySessionId, conflictSessionIds, handlePressSession],
  );

  const listHeader = useMemo(() => {
    const count = filteredSessions.length;
    const countLabel = hasActiveFilters
      ? `${count} ${count === 1 ? 'session' : 'sessions'} found`
      : `${count} ${count === 1 ? 'session' : 'sessions'} this week`;

    return (
      <View style={styles.listHeader}>
        <Text style={[styles.countText, { color: colors.textSecondary }]}>
          {countLabel}
        </Text>
        {hasActiveFilters ? (
          <Pressable
            onPress={clearFilters}
            accessibilityRole="button"
            style={styles.clearButton}
          >
            <Text style={[styles.clearText, { color: colors.primary }]}>
              Clear filters
            </Text>
          </Pressable>
        ) : null}
      </View>
    );
  }, [
    filteredSessions.length,
    hasActiveFilters,
    colors.textSecondary,
    colors.primary,
    clearFilters,
  ]);

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView kind="loading" message="Loading tutoring sessions..." />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusView
          kind="error"
          title="Unable to load sessions"
          message={
            error?.message ||
            'Check your internet connection and try again.'
          }
          onRetry={() => void refetch()}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.controlsContainer,
          {
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: colors.inputBg,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search subject or tutor"
            placeholderTextColor={colors.textMuted}
            style={[styles.searchInput, { color: colors.text }]}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            testID="sessions-search-input"
          />
          {hasActiveFilters ? (
            <Pressable
              onPress={clearFilters}
              accessibilityRole="button"
              accessibilityLabel="Clear search and category filters"
              hitSlop={8}
            >
              <Ionicons
                name="close-circle"
                size={18}
                color={colors.textMuted}
              />
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {FILTER_CATEGORIES.map((category) => (
            <FilterChip
              key={category}
              label={category}
              selected={selectedCategory === category}
              onPress={() => handleSelectCategory(category)}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredSessions}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          <StatusView
            kind="empty"
            message="No sessions match your search."
            actionLabel={hasActiveFilters ? 'Clear filters' : undefined}
            onAction={hasActiveFilters ? clearFilters : undefined}
          />
        }
        contentContainerStyle={
          filteredSessions.length === 0 ? styles.emptyList : styles.listContent
        }
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  controlsContainer: {
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    marginHorizontal: 16,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
  },
  chipsRow: {
    paddingHorizontal: 16,
    paddingTop: 10,
    alignItems: 'center',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 4,
  },
  countText: {
    fontSize: 13,
    fontWeight: '600',
  },
  clearButton: {
    paddingVertical: 2,
    paddingHorizontal: 4,
  },
  clearText: {
    fontSize: 13,
    fontWeight: '700',
  },
  listContent: {
    paddingBottom: 24,
  },
  emptyList: {
    flexGrow: 1,
  },
});
