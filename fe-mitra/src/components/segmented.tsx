import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';

type Props<K extends string> = { options: { key: K; label: string }[]; value: K; onChange: (key: K) => void };

export function Segmented<K extends string>({ options, value, onChange }: Props<K>) {
  return (
    <View style={styles.track}>
      {options.map((o) => (
        <Pressable
          key={o.key}
          accessibilityRole="button"
          accessibilityState={{ selected: o.key === value }}
          onPress={() => onChange(o.key)}
          style={[styles.option, o.key === value && styles.active]}>
          <Text style={[styles.text, o.key === value && styles.textActive]}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', padding: 3, borderRadius: 14, backgroundColor: '#EDE4D7' },
  option: { flex: 1, minHeight: 44, paddingHorizontal: 4, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  active: { backgroundColor: colors.card },
  text: { textAlign: 'center', fontFamily: fonts.bold, fontSize: 12, color: colors.muted },
  textActive: { color: colors.green },
});
