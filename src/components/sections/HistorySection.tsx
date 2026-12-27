import { Phone } from "lucide-react";
import Image from "next/image";
import { Section } from "@/components/ui";
import { CountUp } from "@/components/ui/CountUp";
import { history, media, type Stat } from "@/data/site-data";
import { tel } from "@/lib/links";
import { mediaProps } from "@/lib/media";
import { formatPhone } from "@/lib/site";

/**
 * "History of Ayyub Labs", laid out like the old site's About block: the
 * story and both numbers on the left; the reception photo on the right with
 * a white notch tab in its bottom-left corner holding the years stat
 * (computed, see site-data `stats`). Stacked below lg.
 */
export function HistorySection({ years }: { years: Stat | null }) {
  const photo = mediaProps(media.real.receptionFront);

  return (
    <Section spacing="lg" aria-labelledby="history-heading">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="text-lg font-light text-brand-blue">
            {history.eyebrow}
          </p>
          <h2
            id="history-heading"
            className="mt-1 text-2xl font-bold tracking-tight text-balance text-navy sm:text-3xl lg:text-4xl"
          >
            {history.heading}
          </h2>
          <div className="mt-6 space-y-4 text-base text-pretty text-ink sm:text-lg">
            {history.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <p className="mt-8 text-sm font-semibold tracking-wide text-brand-red-text uppercase">
            Call anytime
          </p>
          <ul className="mt-2 flex flex-col gap-1 sm:flex-row sm:gap-8">
            {history.callAnytime.map((number) => (
              <li key={number}>
                <a
                  href={tel(number)}
                  className="inline-flex min-h-11 items-center gap-3 rounded-md text-2xl font-bold text-navy tabular-nums transition-colors hover:text-brand-blue"
                >
                  <Phone
                    aria-hidden="true"
                    className="size-6 shrink-0 text-brand-red"
                  />
                  {formatPhone(number)}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-tint">
          <Image
            {...photo}
            alt={photo.alt}
            sizes="(min-width: 80rem) 600px, (min-width: 64rem) calc(50vw - 4rem), calc(100vw - 2rem)"
            className="aspect-[4/3] w-full object-cover"
          />
          {years && (
            <div className="absolute bottom-0 left-0 rounded-tr-[1.75rem] bg-white px-5 pt-4 pb-1 sm:px-6 sm:pt-5">
              {/* Concave fillets either side of the tab, like the old site's. */}
              <span
                aria-hidden="true"
                className="absolute bottom-full left-0 notch-fillet"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-full notch-fillet"
              />
              <p className="text-4xl leading-none font-extrabold text-navy sm:text-5xl">
                <CountUp value={years.value} display={years.display} />
              </p>
              <p className="mt-1 text-sm font-semibold text-muted">
                {years.label}
              </p>
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
