import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader } from '@/components/back-header';
import { Button } from '@/components/button';
import { moveOrder, useOrders } from '@/orders/store';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const t = strings.orders;

export default function RejectScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useOrders().orders.find((o) => o.id === id);
  const [reason, setReason] = useState(t.reasons[0]);

  const reject = () => {
    moveOrder(id, 'ditolak', reason);
    router.dismissTo('/pesanan');
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top, paddingBottom: insets.bottom + 24 }]}>
      <BackHeader title={t.rejectTitle(order?.code ?? '')} onBack={() => router.back()} />
      <Text style={styles.hint}>{t.rejectHint}</Text>
      <View accessibilityRole="radiogroup" style={styles.list}>
        {t.reasons.map((r) => {
          const selected = r === reason;
          return (
            <Pressable
              key={r}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => setReason(r)}
              style={[styles.option, selected && styles.optionSelected]}>
              <View style={[styles.radio, selected && styles.radioSelected]} />
              <Text style={styles.label}>{r}</Text>
            </Pressable>
          );
        })}
      </View>
      <Button variant="danger" label={t.rejectOrder} onPress={reject} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.page },
  content: { gap: 12, paddingHorizontal: 14 },
  hint: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },
  list: { gap: 10, marginBottom: 10 },
  option: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card },
  optionSelected: { borderColor: colors.greenDark },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: colors.tabActive },
  radioSelected: { borderWidth: 6, borderColor: colors.greenDark },
  label: { flex: 1, fontFamily: fonts.regular, fontSize: 14, color: colors.text },
});
