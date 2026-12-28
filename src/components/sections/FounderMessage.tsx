import { Medal } from "lucide-react";
import Image from "next/image";
import { Section } from "@/components/ui";
import { founder } from "@/data/site-data";
import { mediaProps } from "@/lib/media";

/**
 * The founder's section on /about, on the tint→white band. His published
 * message is shown only while `messageApproved` is true.
 *
 * The portrait is a 498px crop of the old site's photo, so it is capped at
 * 360px wide to stay sharp (the original is an open question).
 */
export function FounderMessage() {
  const photo = mediaProps(founder.photo);

  return (
    <Section spacing="lg" background="fade" aria-labelledby="founder-heading">
      <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-20">
        <div>
          <p className="mb-2 text-sm font-semibold tracking-wide text-brand-red-text uppercase">
            Founder&apos;s Message
          </p>
          <h2
            id="founder-heading"
            className="text-2xl font-bold tracking-tight text-balance text-navy sm:text-3xl lg:text-4xl"
          >
            {founder.name}
          </h2>
          <p className="mt-2 text-base font-medium text-muted sm:text-lg">
            {[founder.role, ...founder.titles].join(" · ")}
          </p>

          <ul aria-label="Qualifications" className="mt-5 flex flex-wrap gap-2">
            {founder.qualifications.map((qualification) => (
              <li
                key={qualification}
                className="rounded-full bg-navy px-3 py-1 text-sm font-semibold text-white"
              >
                {qualification}
              </li>
            ))}
          </ul>

          {founder.formerRoles.length > 0 && (
            <ul className="mt-6 space-y-2">
              {founder.formerRoles.map((role) => (
                <li
                  key={role.short}
                  className="flex items-center gap-3 font-medium text-ink"
                >
                  <Medal
                    aria-hidden="true"
                    className="size-5 shrink-0 text-brand-blue"
                  />
                  {role.title}
                </li>
              ))}
            </ul>
          )}

          {founder.messageApproved && (
            <figure className="relative mt-8 pt-12">
              <span
                aria-hidden="true"
                className="absolute top-0 -left-1 h-16 overflow-hidden text-[7rem] leading-none font-extrabold text-brand-red/20 select-none"
              >
                &ldquo;
              </span>
              <blockquote className="relative text-lg leading-relaxed font-medium text-pretty text-ink sm:text-xl">
                <p>{founder.message}</p>
              </blockquote>
              <figcaption className="relative mt-4 text-sm font-semibold text-navy">
                {founder.role}
              </figcaption>
            </figure>
          )}
        </div>

        <div className="relative mx-auto w-full max-w-[360px] pr-3 pb-3">
          <div
            aria-hidden="true"
            className="absolute inset-0 top-3 left-3 rounded-2xl border-2 border-navy"
          />
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-tint shadow-card">
            <Image
              {...photo}
              alt={photo.alt}
              sizes="(min-width: 64rem) 360px, min(360px, calc(100vw - 2.75rem))"
              className="size-full object-cover object-top"
            />
          </div>
          <div className="absolute -bottom-4 left-3 rounded-xl bg-white px-4 py-3 shadow-card ring-1 ring-ink/5 sm:-left-8">
            <p className="text-lg leading-tight font-extrabold text-navy">
              {founder.honours}
            </p>
            <p className="text-sm text-muted">{founder.titles[0]}</p>
          </div>
        </div>
      </div>
    </Section>
  );
}
