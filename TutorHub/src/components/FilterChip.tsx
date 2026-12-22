import { memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

type FilterChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

function FilterChipComponent({ label, selected, onPress }: FilterChipProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected ? colors.primary : colors.border,
        },
        pressed && styles.pressed,
      ]}
    >
      <Text
        style={[
          styles.label,
          { color: selected ? colors.primaryContrast : colors.textSecondary },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export const FilterChip = memo(FilterChipComponent);

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 8,
  },
  pressed: {
    opacity: 0.8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
});
