import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, Spacing, FontSize } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface QuantityStepperProps {
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
  min?: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
}

export function QuantityStepper({
  value,
  onIncrement,
  onDecrement,
  min = 0,
  max = 999,
  size = 'md',
  style,
}: QuantityStepperProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const canDecrement = value > min;
  const canIncrement = value < max;

  const getButtonSize = () => {
    switch (size) {
      case 'sm':
        return 28;
      case 'lg':
        return 44;
      default:
        return 36;
    }
  };

  const getIconSize = () => {
    switch (size) {
      case 'sm':
        return 16;
      case 'lg':
        return 24;
      default:
        return 20;
    }
  };

  const buttonSize = getButtonSize();
  const iconSize = getIconSize();

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity
        onPress={onDecrement}
        disabled={!canDecrement}
        style={[
          styles.button,
          {
            width: buttonSize,
            height: buttonSize,
            backgroundColor: canDecrement ? colors.surface : colors.border,
            borderColor: colors.border,
          },
        ]}
        activeOpacity={0.7}
      >
        <Ionicons
          name="remove"
          size={iconSize}
          color={canDecrement ? colors.text : colors.textSecondary}
        />
      </TouchableOpacity>

      <View
        style={[
          styles.valueContainer,
          {
            minWidth: buttonSize,
          },
        ]}
      >
        <Text
          style={[
            styles.value,
            { color: colors.text },
            size === 'sm' && styles.valueSm,
            size === 'lg' && styles.valueLg,
          ]}
        >
          {value}
        </Text>
      </View>

      <TouchableOpacity
        onPress={onIncrement}
        disabled={!canIncrement}
        style={[
          styles.button,
          {
            width: buttonSize,
            height: buttonSize,
            backgroundColor: canIncrement ? Colors.primary : colors.border,
          },
        ]}
        activeOpacity={0.7}
      >
        <Ionicons
          name="add"
          size={iconSize}
          color={canIncrement ? '#ffffff' : colors.textSecondary}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  valueContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.sm,
  },
  value: {
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  valueSm: {
    fontSize: FontSize.sm,
  },
  valueLg: {
    fontSize: FontSize.lg,
  },
});
