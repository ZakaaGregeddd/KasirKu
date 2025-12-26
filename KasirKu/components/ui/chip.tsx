import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors, BorderRadius, Spacing, FontSize } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: React.ReactNode;
  variant?: 'default' | 'outline';
  size?: 'sm' | 'md';
  style?: ViewStyle;
}

export function Chip({
  label,
  selected = false,
  onPress,
  icon,
  variant = 'default',
  size = 'md',
  style,
}: ChipProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const getBackgroundColor = () => {
    if (selected) return Colors.primary;
    if (variant === 'outline') return 'transparent';
    return colors.surface;
  };

  const getTextColor = () => {
    if (selected) return '#ffffff';
    return colors.text;
  };

  const getBorderColor = () => {
    if (selected) return Colors.primary;
    return colors.border;
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.chip,
        size === 'sm' && styles.chipSm,
        {
          backgroundColor: getBackgroundColor(),
          borderColor: getBorderColor(),
        },
        style,
      ]}
    >
      {icon && <>{icon}</>}
      <Text
        style={[
          styles.label,
          size === 'sm' && styles.labelSm,
          { color: getTextColor() },
          icon ? { marginLeft: Spacing.xs } : undefined,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  chipSm: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: '500',
  },
  labelSm: {
    fontSize: FontSize.xs,
  },
});
