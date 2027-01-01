import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, type StyleProp, type ViewStyle } from 'react-native';

// Pengaturan "kurangi animasi" di HP.
let reduced = false;
AccessibilityInfo.isReduceMotionEnabled().then((on) => { reduced = on; });
AccessibilityInfo.addEventListener('reduceMotionChanged', (on) => { reduced = on; });

/** Satu rasa gerak untuk seluruh app: cepat di awal, melambat di akhir. */
export const easeOut = () => ({
  duration: reduced ? 0 : 260,
  easing: Easing.out(Easing.cubic),
  // Web tidak punya native driver.
  useNativeDriver: Platform.OS !== 'web',
});

type Props = { children: ReactNode; /** Jarak asal, dalam px. */ x?: number; y?: number; style?: StyleProp<ViewStyle> };

/** Isi muncul sambil bergeser ke tempatnya. Beri `key` baru supaya bergerak lagi saat isinya berganti. */
export function Enter({ children, x = 0, y = 0, style }: Props) {
  const [progress] = useState(() => new Animated.Value(x === 0 && y === 0 ? 1 : 0));
  useEffect(() => {
    Animated.timing(progress, { toValue: 1, ...easeOut() }).start();
  }, [progress]);
  const from = (distance: number) => progress.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] });
  return (
    <Animated.View style={[style, { opacity: progress, transform: [{ translateX: from(x) }, { translateY: from(y) }] }]}>
      {children}
    </Animated.View>
  );
}
