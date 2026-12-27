import { Section } from "@/components/ui";
import type { Stat } from "@/data/site-data";
import { formatStat } from "@/lib/format-stat";

/**
 * Real, client-supplied figures only. Renders the stats marked `show: true`
 * and nothing when there are none, so it can never show the "0 K" counters of
 * the old site.
 */
export function StatsSection({ stats }: { stats: readonly Stat[] }) {
  const shown = stats.filter((stat) => stat.show);
  if (shown.length === 0) return null;

  return (
    <Section spacing="md" background="tint" aria-label="Key figures">
      <dl className="grid grid-cols-2 gap-6 text-center lg:grid-cols-4">
        {shown.map((stat) => (
          <div key={stat.id} className="flex flex-col">
            <dt className="order-2 mt-1 text-sm font-semibold text-muted">
              {stat.label}
            </dt>
            <dd className="text-3xl font-extrabold text-navy sm:text-4xl">
              {formatStat(stat)}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
