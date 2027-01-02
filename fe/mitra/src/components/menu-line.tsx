import { Image, StyleSheet, Text, View } from 'react-native';

import type { Line } from '@/cashier/menus';
import { rupiah } from '@/lib/format';
import { colors, fonts } from '@/theme';

/** Satu menu dalam rincian penjualan atau pesanan. */
export function MenuLine({ line }: { line: Line }) {
  return (
    <View style={styles.line}>
      <View style={styles.photo}><Image source={line.image} accessible={false} resizeMode="contain" style={styles.image} /></View>
      <View style={styles.flex}>
        <Text style={styles.name}>{line.name}</Text>
        <Text style={styles.qty}>{line.qty} {line.unit}</Text>
      </View>
      <Text style={styles.name}>{rupiah(line.price * line.qty)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  photo: { width: 52, height: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream },
  image: { width: 46, height: 46 },
  name: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color: colors.text },
  qty: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted },
});
