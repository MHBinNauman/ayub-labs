import { Activity, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Section, SectionHeading } from "@/components/ui";
import { services, type Doctor } from "@/data/site-data";
import { mediaProps } from "@/lib/media";
import { serviceHref } from "@/lib/nav";

const serviceName = new Map(services.map((s) => [s.slug, s.name]));

/** 88px circle: the doctor's own photo, or white initials on navy. Never a stock face. */
function Avatar({ doctor }: { doctor: Doctor }) {
  const ring = "ring-2 ring-brand-red ring-offset-2 ring-offset-white";
  if (doctor.photo) {
    const photo = mediaProps(doctor.photo);
    return (
      <Image
        {...photo}
        alt={photo.alt}
        sizes="88px"
        className={`size-[88px] shrink-0 rounded-full object-cover ${ring}`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`grid size-[88px] shrink-0 place-items-center rounded-full bg-navy text-2xl font-bold tracking-wide text-white ${ring}`}
    >
      {doctor.initials}
    </span>
  );
}

/**
 * "Doctors on Board" (the old site's heading), anchor #doctors. Rendered
 * only when resolvedFeatures.doctorsSection is true; empty list → nothing.
 * The founder is not listed here: he has his own section on /about.
 */
export function DoctorsSection({ doctors }: { doctors: readonly Doctor[] }) {
  if (doctors.length === 0) return null;

  return (
    <Section
      id="doctors"
      spacing="lg"
      aria-labelledby="doctors-heading"
      className="scroll-mt-24"
    >
      <div
        aria-hidden="true"
        className="flex items-center justify-center gap-3"
      >
        <span className="h-px w-16 bg-navy/25" />
        <span className="grid size-11 place-items-center rounded-full border border-navy/25 text-brand-red">
          <Activity className="size-5" />
        </span>
        <span className="h-px w-16 bg-navy/25" />
      </div>
      <SectionHeading
        id="doctors-heading"
        align="center"
        className="mt-4"
        title="Doctors on Board"
        sub="Our team of qualified professionals is here to help you."
      />

      <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {doctors.map((doctor) => {
          const related = doctor.serviceSlugs.filter((slug) =>
            serviceName.has(slug),
          );
          return (
            <li
              key={doctor.slug}
              id={doctor.slug}
              data-reveal
              className="card-hover flex h-full scroll-mt-24 flex-col rounded-card bg-white p-6 shadow-card ring-1 ring-ink/5"
            >
              <Avatar doctor={doctor} />
              <h3 className="mt-5 text-lg font-semibold text-navy">
                {doctor.name}
              </h3>
              <p className="mt-2">
                <span                 className="inline-block rounded-full bg-tint px-3 py-1 text-sm font-semibold text-navy">
                  {doctor.specialty}
                </span>
              </p>
              <ul
                aria-label="Qualifications"
                className="mt-4 space-y-1 text-sm text-ink"
              >
                {doctor.qualifications.map((qualification) => (
                  <li key={qualification} className="flex gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-blue"
                    />
                    {qualification}
                  </li>
                ))}
              </ul>
              <ul className="mt-3 mb-4 space-y-1 text-sm text-muted">
                {doctor.roles.map((role) => (
                  <li key={role}>{role}</li>
                ))}
              </ul>
              {doctor.pmdcNo && (
                <p className="mb-4 text-sm text-muted">PMDC {doctor.pmdcNo}</p>
              )}
              {related.length > 0 && (
                <ul className="mt-auto border-t border-ink/10 pt-2">
                  {related.map((slug) => (
                    <li key={slug}>
                      <Link
                        href={serviceHref(slug)}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-semibold text-brand-blue hover:text-navy"
                      >
                        {serviceName.get(slug)}
                        <ArrowRight aria-hidden="true" className="size-4" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
