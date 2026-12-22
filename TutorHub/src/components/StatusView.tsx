import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useTheme } from '@/context/ThemeContext';

type StatusViewProps =
  | {
      kind: 'loading';
      message?: string;
    }
  | {
      kind: 'error';
      title?: string;
      message: string;
      onRetry?: () => void;
      retryLabel?: string;
    }
  | {
      kind: 'empty';
      title?: string;
      message: string;
      iconName?: keyof typeof Ionicons.glyphMap;
      actionLabel?: string;
      onAction?: () => void;
    };

export function StatusView(props: StatusViewProps) {
  const { colors } = useTheme();

  if (props.kind === 'loading') {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.message, { color: colors.textSecondary }]}>
          {props.message ?? 'Loading...'}
        </Text>
      </View>
    );
  }

  if (props.kind === 'error') {
    return (
      <View style={styles.container}>
        <View
          style={[styles.iconCircle, { backgroundColor: colors.dangerBg }]}
        >
          <Ionicons
            name="cloud-offline-outline"
            size={28}
            color={colors.danger}
          />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>
          {props.title ?? 'Something went wrong'}
        </Text>
        <Text style={[styles.message, { color: colors.textSecondary }]}>
          {props.message}
        </Text>
        {props.onRetry ? (
          <PrimaryButton
            title={props.retryLabel ?? 'Retry'}
            onPress={props.onRetry}
            style={styles.button}
          />
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View
        style={[styles.iconCircle, { backgroundColor: colors.surfaceMuted }]}
      >
        <Ionicons
          name={props.iconName ?? 'search-outline'}
          size={28}
          color={colors.textMuted}
        />
      </View>
      {props.title ? (
        <Text style={[styles.title, { color: colors.text }]}>
          {props.title}
        </Text>
      ) : null}
      <Text style={[styles.message, { color: colors.textSecondary }]}>
        {props.message}
      </Text>
      {props.onAction && props.actionLabel ? (
        <PrimaryButton
          title={props.actionLabel}
          variant="secondary"
          onPress={props.onAction}
          style={styles.button}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 40,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 6,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },
  button: {
    marginTop: 18,
    minWidth: 140,
  },
});
