import { describe, expect, it } from "vitest";
import { Prisma } from "../src/generated/prisma/client.js";
import { calculateAverageCost, calculateUnitCogs } from "../src/money/cost.js";
import { calculateExtraPortions } from "../src/money/portion.js";
import { simulatePriceOptions, suggestPrice } from "../src/money/price.js";
import { calculateProfit } from "../src/money/profit.js";

const decimal = (value: string | number) => new Prisma.Decimal(value);
const line = (qty: string | number, avgUnitCost: string | number) => ({
  qty: decimal(qty),
  avgUnitCost: decimal(avgUnitCost),
});

const tahuKrispi = {
  recipe: [line(5, 600), line(40, 18), line(30, 12), line(5, 45)],
  packagingCost: 500n,
  overheadCost: 195n,
};

describe("calculateAverageCost", () => {
  const averageOf = (stockQty: number, avgUnitCost: number, qty: number, totalCost: bigint) => {
    return calculateAverageCost(
      { qty: decimal(stockQty), avgUnitCost: decimal(avgUnitCost) },
      { qty: decimal(qty), totalCost },
    ).toNumber();
  };

  it("menggabungkan harga stok lama dan belanja baru sesuai jumlahnya", () => {
    expect(averageOf(1000, 40, 3000, 180_000n)).toBe(55);
  });

  it("memakai harga belanja baru saat stok kosong", () => {
    expect(averageOf(0, 40, 2000, 100_000n)).toBe(50);
  });

  it("menganggap stok minus sebagai nol", () => {
    expect(averageOf(-500, 40, 2000, 100_000n)).toBe(50);
  });

  it("menyimpan empat angka di belakang koma", () => {
    expect(averageOf(0, 0, 3, 10_000n)).toBe(3333.3333);
  });

  it("tetap menghitung belanja gratis", () => {
    expect(averageOf(1000, 40, 1000, 0n)).toBe(20);
  });
});

describe("calculateUnitCogs", () => {
  it("menjumlahkan bahan, kemasan, dan biaya produksi", () => {
    expect(calculateUnitCogs(tahuKrispi)).toEqual({ unitCogs: 5000n, isComplete: true });
  });

  it("membulatkan satu kali di hasil akhir", () => {
    const menu = { recipe: [line(1, 0.4), line(1, 0.4), line(1, 0.4)], packagingCost: 0n, overheadCost: 0n };

    expect(calculateUnitCogs(menu).unitCogs).toBe(1n);
  });

  it("menandai HPP belum lengkap saat ada bahan tanpa harga", () => {
    const menu = { ...tahuKrispi, recipe: [...tahuKrispi.recipe, line(1, 0)] };

    expect(calculateUnitCogs(menu)).toEqual({ unitCogs: 5000n, isComplete: false });
  });

  it("menandai HPP belum lengkap saat menu belum punya resep", () => {
    expect(calculateUnitCogs({ ...tahuKrispi, recipe: [] })).toEqual({ unitCogs: 695n, isComplete: false });
  });
});

describe("calculateProfit", () => {
  it("mengurangi penjualan dengan HPP, bahan terbuang, dan biaya lain", () => {
    expect(calculateProfit({ revenue: 465_000n, cogs: 233_400n, waste: 12_600n, expenses: 35_000n })).toBe(184_000n);
  });

  it("menghasilkan angka minus saat rugi", () => {
    expect(calculateProfit({ revenue: 50_000n, cogs: 30_000n, waste: 10_000n, expenses: 25_000n })).toBe(-15_000n);
  });
});

describe("suggestPrice", () => {
  it.each([
    [9000n, "0.4", 15_000n],
    [5000n, "0.3", 7500n],
    [5000n, "0.4", 8500n],
    [5000n, "0.5", 10_000n],
    [9001n, "0.4", 15_500n],
    [9000n, "0", 9000n],
    [0n, "0.4", 0n],
  ])("HPP %i dengan margin %s disarankan %i", (unitCogs, margin, price) => {
    expect(suggestPrice(unitCogs, decimal(margin))).toBe(price);
  });

  it.each(["1", "1.2", "-0.1"])("menolak margin %s", (margin) => {
    expect(() => suggestPrice(9000n, decimal(margin))).toThrow(RangeError);
  });
});

describe("simulatePriceOptions", () => {
  const seblak = {
    price: 10_000n,
    targetMargin: decimal("0.4"),
    recipe: [line(100, 45), line(50, 30)],
    packagingCost: 1000n,
    overheadCost: 0n,
  };

  it("membandingkan tahan harga, naikkan harga, dan kurangi isi", () => {
    expect(simulatePriceOptions(seblak)).toEqual([
      { option: "tahan", price: 10_000n, unitCogs: 7000n, unitProfit: 3000n, reductionPercent: 0 },
      { option: "naikkan_harga", price: 12_000n, unitCogs: 7000n, unitProfit: 5000n, reductionPercent: 0 },
      { option: "kurangi_isi", price: 10_000n, unitCogs: 5980n, unitProfit: 4020n, reductionPercent: 17 },
    ]);
  });

  it("hanya menyarankan tahan harga saat target sudah tercapai", () => {
    const options = simulatePriceOptions({ ...seblak, price: 12_000n });

    expect(options.map(({ option }) => option)).toEqual(["tahan"]);
  });

  it("tidak menyarankan kurangi isi saat kemasan saja sudah melewati batas modal", () => {
    const options = simulatePriceOptions({ ...seblak, packagingCost: 6000n });

    expect(options.map(({ option }) => option)).toEqual(["tahan", "naikkan_harga"]);
  });

  it("menunjukkan kerugian saat harga sekarang di bawah HPP", () => {
    const [hold] = simulatePriceOptions({ ...seblak, price: 5000n });

    expect(hold.unitProfit).toBe(-2000n);
  });
});

describe("calculateExtraPortions", () => {
  const ingredient = (stockQty: number, qtyPerPortion: number, reserved: [number, number][] = []) => ({
    stockQty: decimal(stockQty),
    qtyPerPortion: decimal(qtyPerPortion),
    reserved: reserved.map(([qty, portions]) => ({ qtyPerPortion: decimal(qty), portions })),
  });

  it("mengikuti bahan yang paling cepat habis dan membulatkan ke bawah", () => {
    expect(calculateExtraPortions([ingredient(1000, 100), ingredient(290, 40)])).toBe(7);
  });

  it("menyisihkan bahan untuk sisa porsi dan pesanan yang berjalan", () => {
    expect(calculateExtraPortions([ingredient(1000, 100, [[100, 3], [50, 4]])])).toBe(5);
  });

  it("mengembalikan 0 saat bahan kurang atau stok minus", () => {
    expect(calculateExtraPortions([ingredient(1000, 100), ingredient(50, 40, [[40, 2]])])).toBe(0);
    expect(calculateExtraPortions([ingredient(-200, 100)])).toBe(0);
  });

  it("menghitung takaran desimal dengan tepat", () => {
    expect(calculateExtraPortions([ingredient(0.3, 0.1)])).toBe(3);
  });

  it("tidak bisa menghitung menu tanpa resep", () => {
    expect(calculateExtraPortions([])).toBeNull();
  });
});
