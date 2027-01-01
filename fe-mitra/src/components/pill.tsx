import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';
import { Icon } from './icon';

const TONES = {
  clay: { backgroundColor: colors.claySoft, color: colors.danger },
  cream: { backgroundColor: colors.cream, color: colors.text },
  green: { backgroundColor: colors.greenSoft, color: colors.greenDark },
};
export type Tone = keyof typeof TONES;

export function Pill({ text, tone, icon }: { text: string; tone: Tone; icon?: ComponentProps<typeof Icon>['name'] }) {
  const { backgroundColor, color } = TONES[tone];
  return (
    <View style={[styles.pill, { backgroundColor }]}>
      {icon && <Icon name={icon} size={13} color={color} />}
      <Text style={[styles.text, { color }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8 },
  text: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 16, fontVariant: ['tabular-nums'] },
});
