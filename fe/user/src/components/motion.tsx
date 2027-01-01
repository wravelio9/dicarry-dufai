import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

// Pengaturan "kurangi animasi" di HP.
let reduced = false;
AccessibilityInfo.isReduceMotionEnabled().then((on) => { reduced = on; });
AccessibilityInfo.addEventListener('reduceMotionChanged', (on) => { reduced = on; });

/** Satu rasa gerak untuk seluruh app: cepat di awal, melambat di akhir. */
export const easeOut = (duration = 260) => ({
  duration: reduced ? 0 : duration,
  easing: Easing.out(Easing.cubic),
  // Web tidak punya native driver.
  useNativeDriver: Platform.OS !== 'web',
});

type Props = { children: ReactNode; /** Jarak asal, dalam px. */ x?: number; y?: number; /** Jeda sebelum bergerak, dalam ms. */ delay?: number; style?: StyleProp<ViewStyle> };

/** Isi muncul sambil bergeser ke tempatnya. Beri `key` baru supaya bergerak lagi saat isinya berganti. */
export function Enter({ children, x = 0, y = 0, delay = 0, style }: Props) {
  const [progress] = useState(() => new Animated.Value(x === 0 && y === 0 ? 1 : 0));
  useEffect(() => {
    Animated.timing(progress, { toValue: 1, ...easeOut(delay ? 420 : 260), delay: reduced ? 0 : delay }).start();
  }, [progress, delay]);
  const from = (distance: number) => progress.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] });
  return (
    <Animated.View style={[style, { opacity: progress, transform: [{ translateX: from(x) }, { translateY: from(y) }] }]}>
      {children}
    </Animated.View>
  );
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Tombol yang mengecil sedikit saat ditekan. */
export function Press({ style, ...props }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> }) {
  const [scale] = useState(() => new Animated.Value(1));
  const to = (toValue: number) => Animated.timing(scale, { toValue, ...easeOut(160) }).start();
  return (
    <AnimatedPressable
      accessibilityRole="button"
      onPressIn={() => to(0.96)}
      onPressOut={() => to(1)}
      style={[style, { transform: [{ scale }] }]}
      {...props}
    />
  );
}
