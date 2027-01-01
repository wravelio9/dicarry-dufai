import { menusNow, type Menu } from '@/cashier/menus';
import { rupiah } from '@/lib/format';
import { strings } from '@/strings';
import { BEST_SELLER, DAYS, MONTH_PROFITS, TOP_WASTE } from './data';
import { sheetsNow } from './sheets';

const t = strings.assistant;

export type Answer = {
  text?: string;
  menu?: { menu: Menu; qty: number };
  bars?: { label: string; value: number }[];
  /** Sumber dan periode data (PRD M-13). Kosong jika datanya tidak ada. */
  period?: string;
};

const TOPICS: { words: RegExp; answer: () => Answer }[] = [
  {
    words: /laku|laris|favorit/,
    answer: () => ({ menu: { menu: menusNow().find((m) => m.id === BEST_SELLER.menuId)!, qty: BEST_SELLER.qty }, period: t.week }),
  },
  { words: /boros|buang/, answer: () => ({ text: t.waste(TOP_WASTE.name, rupiah(TOP_WASTE.cost)), period: t.month }) },
  {
    words: /ramai|rame/,
    answer: () => {
      const best = DAYS.reduce((a, b) => (b.revenue > a.revenue ? b : a));
      return { text: t.busiest(strings.weekdaysLong[new Date(`${best.day}T00:00:00Z`).getUTCDay()], rupiah(best.revenue)), period: t.week };
    },
  },
  {
    words: /november|bulan lalu/,
    answer: () => {
      const [before, now] = MONTH_PROFITS.slice(-2);
      return {
        text: t.compare(rupiah(now), rupiah(now - before)),
        bars: [{ label: strings.months[10], value: before }, { label: strings.months[11], value: now }],
        period: t.twoMonths,
      };
    },
  },
];

// shortcut: mencocokkan kata kunci ke data dummy, ganti ke `POST /ai-assistant` saat BE tersedia
export function ask(question: string): Answer {
  const topic = TOPICS.find((x) => x.words.test(question.toLowerCase()));
  if (!topic) return { text: t.noData };
  const answer = topic.answer();
  return { ...answer, period: t.source(sheetsNow().connected, answer.period!) };
}
