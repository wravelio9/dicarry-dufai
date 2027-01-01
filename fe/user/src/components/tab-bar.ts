import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Menu bawah melayang di atas isi, jadi setiap halaman perlu tahu tingginya. */
export const useTabBarHeight = () => 68 + useSafeAreaInsets().bottom;
