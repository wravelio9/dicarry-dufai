import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';
import { easeOut } from './motion';

const PAD = 3;

type Props<K extends string> = { options: { key: K; label: string }[]; value: K; onChange: (key: K) => void };

export function Segmented<K extends string>({ options, value, onChange }: Props<K>) {
  const index = options.findIndex((o) => o.key === value);
  const [width, setWidth] = useState(0);
  const [position] = useState(() => new Animated.Value(index));
  useEffect(() => {
    Animated.timing(position, { toValue: index, ...easeOut() }).start();
  }, [position, index]);
  const step = (width - PAD * 2) / options.length;

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={styles.track}>
      {width > 0 && (
        <Animated.View style={[styles.thumb, { width: step, transform: [{ translateX: Animated.multiply(position, step) }] }]} />
      )}
      {options.map((o) => (
        <Pressable
          key={o.key}
          accessibilityRole="button"
          accessibilityState={{ selected: o.key === value }}
          onPress={() => onChange(o.key)}
          style={styles.option}>
          <Text style={[styles.text, o.key === value && styles.textActive]}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', padding: PAD, borderRadius: 14, backgroundColor: '#EDE4D7' },
  thumb: { position: 'absolute', top: PAD, bottom: PAD, left: PAD, borderRadius: 11, backgroundColor: colors.card },
  option: { flex: 1, minHeight: 44, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center' },
  text: { textAlign: 'center', fontFamily: fonts.bold, fontSize: 12, color: colors.muted },
  textActive: { color: colors.green },
});
