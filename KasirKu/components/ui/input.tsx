import React from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  ViewStyle,
  TextInputProps,
} from 'react-native';
import { Colors, BorderRadius, Spacing, FontSize } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  prefix?: string | React.ReactNode;
  suffix?: React.ReactNode;
  containerStyle?: ViewStyle;
}

export function Input({
  label,
  error,
  prefix,
  suffix,
  containerStyle,
  style,
  ...props
}: InputProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <View style={containerStyle}>
      {label && (
        <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      )}
      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: colors.surface,
            borderColor: error ? Colors.error : colors.border,
          },
        ]}
      >
        {prefix && (
          <View style={styles.prefix}>
            {typeof prefix === 'string' ? (
              <Text style={[styles.prefixText, { color: colors.textSecondary }]}>
                {prefix}
              </Text>
            ) : (
              prefix
            )}
          </View>
        )}
        <TextInput
          style={[
            styles.input,
            { color: colors.text },
            prefix ? styles.inputWithPrefix : undefined,
            suffix ? styles.inputWithSuffix : undefined,
            style,
          ]}
          placeholderTextColor={colors.textSecondary}
          {...props}
        />
        {suffix && <View style={styles.suffix}>{suffix}</View>}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: FontSize.sm,
    fontWeight: '500',
    marginBottom: Spacing.sm,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  input: {
    flex: 1,
    fontSize: FontSize.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  inputWithPrefix: {
    paddingLeft: Spacing.sm,
  },
  inputWithSuffix: {
    paddingRight: Spacing.sm,
  },
  prefix: {
    paddingLeft: Spacing.lg,
  },
  prefixText: {
    fontSize: FontSize.md,
    fontWeight: '500',
  },
  suffix: {
    paddingRight: Spacing.md,
  },
  error: {
    color: Colors.error,
    fontSize: FontSize.xs,
    marginTop: Spacing.xs,
  },
});
