import { Prisma } from "../generated/prisma/client.js";
import type { price_option } from "../generated/prisma/enums.js";
import { calculateIngredientCost, calculateUnitCogs, toDecimal, toRupiah, type MenuCost } from "./cost.js";

const PRICE_STEP = 500;

interface PriceSimulation extends MenuCost {
  price: bigint;
  targetMargin: Prisma.Decimal;
}

export interface PriceOption {
  option: price_option;
  price: bigint;
  unitCogs: bigint;
  unitProfit: bigint;
  reductionPercent: number;
}

const costShareOf = (targetMargin: Prisma.Decimal) => {
  if (targetMargin.lt(0) || targetMargin.gte(1)) {
    throw new RangeError("Target margin harus dari 0 sampai kurang dari 1");
  }
  return new Prisma.Decimal(1).minus(targetMargin);
};

export const suggestPrice = (unitCogs: bigint, targetMargin: Prisma.Decimal) => {
  const steps = toDecimal(unitCogs).div(costShareOf(targetMargin).times(PRICE_STEP)).ceil();
  return toRupiah(steps.times(PRICE_STEP));
};

const calculateReductionPercent = ({ price, targetMargin, recipe, packagingCost, overheadCost }: PriceSimulation) => {
  const ingredientBudget = toDecimal(price)
    .times(costShareOf(targetMargin))
    .minus(toDecimal(packagingCost + overheadCost));
  if (ingredientBudget.lte(0)) return 100;

  const ingredientCost = calculateIngredientCost(recipe);
  if (ingredientCost.lte(ingredientBudget)) return 0;

  return ingredientCost.minus(ingredientBudget).times(100).div(ingredientCost).ceil().toNumber();
};

const reduceRecipe = (menu: MenuCost, percent: number): MenuCost => {
  const ratio = new Prisma.Decimal(100 - percent).div(100);
  return { ...menu, recipe: menu.recipe.map((line) => ({ ...line, qty: line.qty.times(ratio) })) };
};

export const simulatePriceOptions = (input: PriceSimulation) => {
  const { price, targetMargin } = input;
  const { unitCogs } = calculateUnitCogs(input);
  const options: PriceOption[] = [
    { option: "tahan", price, unitCogs, unitProfit: price - unitCogs, reductionPercent: 0 },
  ];

  const suggestedPrice = suggestPrice(unitCogs, targetMargin);
  if (suggestedPrice > price) {
    options.push({
      option: "naikkan_harga",
      price: suggestedPrice,
      unitCogs,
      unitProfit: suggestedPrice - unitCogs,
      reductionPercent: 0,
    });
  }

  const reductionPercent = calculateReductionPercent(input);
  if (reductionPercent > 0 && reductionPercent < 100) {
    const reduced = calculateUnitCogs(reduceRecipe(input, reductionPercent));
    options.push({
      option: "kurangi_isi",
      price,
      unitCogs: reduced.unitCogs,
      unitProfit: price - reduced.unitCogs,
      reductionPercent,
    });
  }

  return options;
};
