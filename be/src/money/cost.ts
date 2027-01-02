import { Prisma } from "../generated/prisma/client.js";

export interface RecipeLine {
  qty: Prisma.Decimal;
  avgUnitCost: Prisma.Decimal;
}

export interface MenuCost {
  recipe: RecipeLine[];
  packagingCost: bigint;
  overheadCost: bigint;
}

interface IngredientStock {
  qty: Prisma.Decimal;
  avgUnitCost: Prisma.Decimal;
}

interface Purchase {
  qty: Prisma.Decimal;
  totalCost: bigint;
}

export const toDecimal = (amount: bigint) => new Prisma.Decimal(amount.toString());

export const toRupiah = (amount: Prisma.Decimal) => BigInt(amount.toFixed(0, Prisma.Decimal.ROUND_HALF_UP));

export const calculateAverageCost = (stock: IngredientStock, purchase: Purchase) => {
  const stockQty = Prisma.Decimal.max(stock.qty, 0);
  const totalCost = stockQty.times(stock.avgUnitCost).plus(toDecimal(purchase.totalCost));

  return totalCost.div(stockQty.plus(purchase.qty)).toDecimalPlaces(4, Prisma.Decimal.ROUND_HALF_UP);
};

export const calculateIngredientCost = (recipe: RecipeLine[]) => {
  return recipe.reduce((total, line) => total.plus(line.qty.times(line.avgUnitCost)), new Prisma.Decimal(0));
};

export const calculateUnitCogs = ({ recipe, packagingCost, overheadCost }: MenuCost) => {
  return {
    unitCogs: toRupiah(calculateIngredientCost(recipe).plus(toDecimal(packagingCost + overheadCost))),
    isComplete: recipe.length > 0 && recipe.every((line) => line.avgUnitCost.gt(0)),
  };
};
