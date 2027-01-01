import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts } from '@/theme';

type ButtonProps = { label: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'danger'; disabled?: boolean };

export function Button({ label, onPress, variant = 'primary', disabled }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, variant !== 'primary' && styles[variant], pressed && styles.pressed, disabled && styles.disabled]}>
      <Text style={[styles.text, variant === 'secondary' && styles.textSecondary]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 48, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.green },
  secondary: { backgroundColor: colors.cream },
  danger: { backgroundColor: colors.danger },
  text: { fontFamily: fonts.bold, fontSize: 14, color: colors.card },
  textSecondary: { color: colors.muted },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.7 },
});
