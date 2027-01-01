import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Sheet } from '@/components/sheet';
import { colors, fonts } from '@/theme';

type Props<V> = { title: string; options: { label: string; value: V }[]; value: V; onChange: (value: V) => void; onClose: () => void };

export function ChoiceSheet<V>({ title, options, value, onChange, onClose }: Props<V>) {
  return (
    <Sheet title={title} onClose={onClose}>
      {(dismiss) => (
        <View accessibilityRole="radiogroup">
          {options.map((o) => (
            <Pressable
              key={o.label}
              accessibilityRole="radio"
              accessibilityState={{ checked: o.value === value }}
              aria-checked={o.value === value}
              onPress={() => { onChange(o.value); dismiss(onClose); }}
              style={({ pressed }) => [styles.option, pressed && styles.pressed]}>
              <Text style={[styles.text, o.value === value && styles.textActive]}>{o.label}</Text>
              {o.value === value && <Icon name="check" color={colors.green} />}
            </Pressable>
          ))}
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  option: { minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: colors.border },
  pressed: { opacity: 0.6 },
  text: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  textActive: { fontFamily: fonts.bold, color: colors.green },
});
