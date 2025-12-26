import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, Spacing, FontSize } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface NumericKeypadProps {
  onKeyPress: (key: string) => void;
  onClear: () => void;
  onBackspace: () => void;
  style?: ViewStyle;
}

export function NumericKeypad({
  onKeyPress,
  onClear,
  onBackspace,
  style,
}: NumericKeypadProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const keys = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['C', '0', 'backspace'],
  ];

  const renderKey = (key: string) => {
    const isSpecial = key === 'C' || key === 'backspace';

    return (
      <TouchableOpacity
        key={key}
        onPress={() => {
          if (key === 'C') {
            onClear();
          } else if (key === 'backspace') {
            onBackspace();
          } else {
            onKeyPress(key);
          }
        }}
        style={[
          styles.key,
          {
            backgroundColor: isSpecial ? colors.surface : colors.background,
            borderColor: colors.border,
          },
        ]}
        activeOpacity={0.7}
      >
        {key === 'backspace' ? (
          <Ionicons name="backspace-outline" size={24} color={colors.text} />
        ) : (
          <Text
            style={[
              styles.keyText,
              {
                color: key === 'C' ? Colors.error : colors.text,
              },
            ]}
          >
            {key}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, style]}>
      {keys.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map(renderKey)}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  key: {
    flex: 1,
    aspectRatio: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  keyText: {
    fontSize: FontSize.xxl,
    fontWeight: '600',
  },
});
