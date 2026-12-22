export type PeriodKey = "7j" | "30j" | "mois" | "tout";

export const PERIODS: { key: PeriodKey; label: string }[] = [
  { key: "7j", label: "7 jours" },
  { key: "30j", label: "30 jours" },
  { key: "mois", label: "Ce mois" },
  { key: "tout", label: "Tout" },
];

export type DailyPoint = { day: string; revenue: number; orders: number };

export type Stats = {
  orders_count: number;
  revenue: number;
  revenue_orders_count: number;
  delivered_revenue: number;
  customers_count: number;
  status_counts: Record<string, number>;
  daily: DailyPoint[];
  top_products: { name: string; quantity: number; revenue: number }[];
  top_cities: { city: string; orders: number }[];
  low_stock: { id: string; name: string; stock: number }[];
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function isPeriodKey(value: unknown): value is PeriodKey {
  return PERIODS.some((p) => p.key === value);
}

/**
 * Bornes de la période. Le Sénégal est en heure UTC toute l'année,
 * on peut donc calculer les jours directement en UTC.
 */
export function getRange(period: PeriodKey, now: Date = new Date()) {
  const todayStart = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  const to = new Date(todayStart + DAY_MS);

  let from: Date;
  if (period === "7j") {
    from = new Date(todayStart - 6 * DAY_MS);
  } else if (period === "30j") {
    from = new Date(todayStart - 29 * DAY_MS);
  } else if (period === "mois") {
    from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  } else {
    from = new Date(Date.UTC(2020, 0, 1));
  }

  // Période précédente de même durée, pour les comparaisons (pas pour « Tout »)
  const length = to.getTime() - from.getTime();
  const previous =
    period === "tout"
      ? null
      : { from: new Date(from.getTime() - length), to: from };

  return { from, to, previous };
}

/** Variation en pourcentage, ou null si la comparaison n'a pas de sens. */
export function percentChange(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return ((current - previous) / previous) * 100;
}