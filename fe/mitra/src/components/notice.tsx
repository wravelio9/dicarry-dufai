import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';
import { Icon } from './icon';

const TONES = {
  green: { backgroundColor: colors.greenSoft, icon: colors.green },
  cream: { backgroundColor: colors.cream, icon: colors.danger },
  info: { backgroundColor: colors.cream, icon: colors.green },
  clay: { backgroundColor: colors.claySoft, icon: colors.danger },
  warm: { backgroundColor: '#D2AE99', icon: colors.text },
};

type Props = { icon: ComponentProps<typeof Icon>['name']; tone: keyof typeof TONES; title?: string; text: string };

export function Notice({ icon, tone, title, text }: Props) {
  return (
    <View accessibilityLiveRegion="polite" style={[styles.notice, { backgroundColor: TONES[tone].backgroundColor }]}>
      <Icon name={icon} size={18} color={TONES[tone].icon} />
      <View style={styles.flex}>
        {title && <Text style={styles.title}>{title}</Text>}
        <Text style={styles.text}>{text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 12 },
  title: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.text },
  text: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 18, color: colors.text },
});
