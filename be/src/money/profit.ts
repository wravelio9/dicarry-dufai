interface DailyTotals {
  revenue: bigint;
  cogs: bigint;
  waste: bigint;
  expenses: bigint;
}

export const calculateProfit = ({ revenue, cogs, waste, expenses }: DailyTotals) => {
  return revenue - cogs - waste - expenses;
};
