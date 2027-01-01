import type { ImageSourcePropType } from 'react-native';

import type { Food } from './data';
import type { MenuArt } from './menus';

// Dibuat oleh `npm run art`. Metro butuh require yang tertulis langsung.
export const shopImages: Record<string, ImageSourcePropType> = {
  geprek: require('../../assets/art/shops/geprek.webp'),
  esteh: require('../../assets/art/shops/esteh.webp'),
  bakso: require('../../assets/art/shops/bakso.webp'),
  kuecubit: require('../../assets/art/shops/kuecubit.webp'),
  martabak: require('../../assets/art/shops/martabak.webp'),
  buah: require('../../assets/art/shops/buah.webp'),
  batagor: require('../../assets/art/shops/batagor.webp'),
  kopi: require('../../assets/art/shops/kopi.webp'),
  uduk: require('../../assets/art/shops/uduk.webp'),
  tahu: require('../../assets/art/shops/tahu.webp'),
  boba: require('../../assets/art/shops/boba.webp'),
  dapur: require('../../assets/art/shops/dapur.webp'),
  pecel: require('../../assets/art/shops/pecel.webp'),
  bakwan: require('../../assets/art/shops/bakwan.webp'),
};

export const foodImages: Record<Food, ImageSourcePropType> = {
  Ayam: require('../../assets/art/food/ayam.webp'),
  Telur: require('../../assets/art/food/telur.webp'),
  Minuman: require('../../assets/art/food/minuman.webp'),
  Nasi: require('../../assets/art/food/nasi.webp'),
  Gorengan: require('../../assets/art/food/gorengan.webp'),
};

export const menuImages: Record<MenuArt, ImageSourcePropType> = {
  ...foodImages,
  Bakso: require('../../assets/art/food/bakso.webp'),
  KueCubit: require('../../assets/art/food/kuecubit.webp'),
  Martabak: require('../../assets/art/food/martabak.webp'),
  Batagor: require('../../assets/art/food/batagor.webp'),
  Kopi: require('../../assets/art/food/kopi.webp'),
  Boba: require('../../assets/art/food/boba.webp'),
  EsBuah: require('../../assets/art/food/esbuah.webp'),
};
