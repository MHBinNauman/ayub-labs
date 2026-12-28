import { Container } from "@/components/ui";
import { CountUp } from "@/components/ui/CountUp";
import { Reveal, REVEAL_STAGGER } from "@/components/ui/Reveal";
import { brand, type Stat } from "@/data/site-data";
import { statIcon } from "@/lib/stat-icons";

/**
 * The navy → logo blue stats band on /about (the old site had a blue band of
 * counters). Only stats marked `show: true` reach it. Each number counts up
 * once when 30% visible; the server HTML holds the final figure, so a "0"
 * never ships and reduced motion sees it static.
 */
export function StatsBand({ stats }: { stats: readonly Stat[] }) {
  const shown = stats.filter((stat) => stat.show);
  if (shown.length === 0) return null;

  return (
    <section
      aria-labelledby="stats-heading"
      className="bg-linear-to-br from-navy to-brand-blue py-14 text-white lg:py-20"
    >
      <Container>
        <h2 id="stats-heading" className="sr-only">
          {brand.shortName} in numbers
        </h2>
        <Reveal stagger={REVEAL_STAGGER}>
          <dl className="grid gap-10 sm:grid-cols-3">
            {shown.map((stat) => {
              const Icon = statIcon(stat.icon);
              return (
                <div
                  key={stat.id}
                  data-reveal
                  className="flex flex-col items-center text-center"
                >
                  <dt className="order-last mt-1 font-medium text-white/80">
                    {stat.label}
                  </dt>
                  <dd className="flex flex-col items-center">
                    {Icon && (
                      <span className="grid size-14 place-items-center rounded-full bg-white/10">
                        <Icon
                          aria-hidden="true"
                          className="size-7 text-white"
                        />
                      </span>
                    )}
                    <span className="mt-4 text-4xl font-extrabold sm:text-5xl">
                      <CountUp
                        value={stat.value}
                        display={stat.display}
                        amount={0.3}
                      />
                    </span>
                  </dd>
                </div>
              );
            })}
          </dl>
          {/* white/80, not /60: /60 is 4.3:1 on the logo-blue end, under AA. */}
          <p className="mt-10 text-center text-sm text-white/80">
            Figures provided by {brand.shortName}.
          </p>
        </Reveal>
      </Container>
    </section>
  );
}
