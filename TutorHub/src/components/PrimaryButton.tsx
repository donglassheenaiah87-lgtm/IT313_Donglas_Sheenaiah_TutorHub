import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';

type ButtonVariant = 'primary' | 'secondary' | 'warning' | 'danger' | 'outline';

type PrimaryButtonProps = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

export function PrimaryButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  accessibilityLabel,
}: PrimaryButtonProps) {
  const { colors } = useTheme();
  const isDisabled = disabled || loading;

  const getPalette = () => {
    switch (variant) {
      case 'warning':
        return {
          bg: colors.warning,
          pressedBg: '#B45309',
          text: '#FFFFFF',
          border: colors.warning,
        };
      case 'danger':
        return {
          bg: colors.danger,
          pressedBg: '#B91C1C',
          text: '#FFFFFF',
          border: colors.danger,
        };
      case 'secondary':
        return {
          bg: colors.surfaceMuted,
          pressedBg: colors.border,
          text: colors.text,
          border: colors.border,
        };
      case 'outline':
        return {
          bg: 'transparent',
          pressedBg: colors.surfaceMuted,
          text: colors.danger,
          border: colors.dangerBorder,
        };
      case 'primary':
      default:
        return {
          bg: colors.primary,
          pressedBg: colors.primaryPressed,
          text: colors.primaryContrast,
          border: colors.primary,
        };
    }
  };

  const palette = getPalette();

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: pressed && !isDisabled ? palette.pressedBg : palette.bg,
          borderColor: palette.border,
        },
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.text} />
      ) : (
        <Text style={[styles.text, { color: palette.text }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 13,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  disabled: {
    opacity: 0.55,
  },
  text: {
    fontSize: 15,
    fontWeight: '700',
  },
});
