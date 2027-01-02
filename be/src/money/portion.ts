import { Prisma } from "../generated/prisma/client.js";

interface ReservedPortions {
  qtyPerPortion: Prisma.Decimal;
  portions: number;
}

interface PortionIngredient {
  stockQty: Prisma.Decimal;
  qtyPerPortion: Prisma.Decimal;
  reserved: ReservedPortions[];
}

export const calculateExtraPortions = (ingredients: PortionIngredient[]) => {
  if (ingredients.length === 0) return null;

  const portions = ingredients.map(({ stockQty, qtyPerPortion, reserved }) => {
    const available = reserved.reduce((left, item) => left.minus(item.qtyPerPortion.times(item.portions)), stockQty);
    return available.div(qtyPerPortion).floor();
  });

  return Math.max(0, Prisma.Decimal.min(...portions).toNumber());
};
