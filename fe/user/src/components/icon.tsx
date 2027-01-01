import { Lucide } from '@react-native-vector-icons/lucide';
import type { ComponentProps } from 'react';

import { colors } from '@/theme';

/** Ikon selalu hiasan: artinya dibawa teks atau label di sebelahnya. */
export function Icon({ size = 20, color = colors.text, ...props }: ComponentProps<typeof Lucide>) {
  return <Lucide size={size} color={color} accessible={false} importantForAccessibility="no" aria-hidden {...props} />;
}
