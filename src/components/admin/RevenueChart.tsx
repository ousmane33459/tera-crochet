import type { DailyPoint } from "@/lib/stats";
import { formatPrice } from "@/utils/format";

function shortDate(day: string): string {
  const [, month, date] = day.split("-");
  return `${date}/${month}`;
}

export default function RevenueChart({ data }: { data: DailyPoint[] }) {
  const max = Math.max(1, ...data.map((p) => p.revenue));
  const best = data.reduce((a, b) => (b.revenue > a.revenue ? b : a), data[0]);
  const middle = data[Math.floor(data.length / 2)];

  return (
    <div>
      <div
        role="img"
        aria-label={`Ventes par jour du ${shortDate(data[0].day)} au ${shortDate(
          data[data.length - 1].day,
        )}`}
        className="flex h-40 items-end gap-[3px]"
      >
        {data.map((point) => (
          <div
            key={point.day}
            title={`${shortDate(point.day)} : ${formatPrice(point.revenue)} · ${point.orders} commande${point.orders > 1 ? "s" : ""}`}
            className="flex h-full min-w-0 flex-1 flex-col justify-end"
          >
            <div
              className={`w-full rounded-t ${point.revenue > 0 ? "bg-cocoa" : "bg-line"}`}
              style={{
                height:
                  point.revenue > 0
                    ? `${Math.max(5, (point.revenue / max) * 100)}%`
                    : "2px",
              }}
            />
          </div>
        ))}
      </div>

      <div className="mt-2 flex justify-between text-[11px] text-muted">
        <span>{shortDate(data[0].day)}</span>
        <span>{shortDate(middle.day)}</span>
        <span>{shortDate(data[data.length - 1].day)}</span>
      </div>

      {best.revenue > 0 ? (
        <p className="mt-3 text-xs text-muted">
          Meilleur jour : <span className="text-ink">{shortDate(best.day)}</span>{" "}
          · {formatPrice(best.revenue)}
        </p>
      ) : (
        <p className="mt-3 text-xs text-muted">
          Aucune vente confirmée sur cette période.
        </p>
      )}
    </div>
  );
}