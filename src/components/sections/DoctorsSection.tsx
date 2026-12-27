import Image from "next/image";
import { Section, SectionHeading } from "@/components/ui";
import type { Doctor } from "@/data/site-data";
import { mediaProps } from "@/lib/media";

/**
 * Doctor roster. Rendered only when resolvedFeatures.doctorsSection is true
 * (it switches on once site-data.ts lists doctors); empty list → nothing.
 * A doctor without a photo gets an initials monogram, never a stock face.
 */
export function DoctorsSection({ doctors }: { doctors: readonly Doctor[] }) {
  if (doctors.length === 0) return null;

  return (
    <Section spacing="lg" aria-labelledby="doctors-heading">
      <SectionHeading id="doctors-heading" eyebrow="Our team" title="Doctors" />
      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {doctors.map((doctor) => (
          <li
            key={doctor.slug}
            className="flex gap-4 rounded-card bg-white p-5 shadow-card ring-1 ring-ink/5"
          >
            {doctor.photo ? (
              <Image
                {...mediaProps(doctor.photo)}
                alt={doctor.photo.alt}
                sizes="88px"
                className="size-[88px] shrink-0 rounded-full object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="grid size-[88px] shrink-0 place-items-center rounded-full bg-navy text-2xl font-bold text-white"
              >
                {doctor.initials}
              </span>
            )}
            <div>
              <h3 className="font-semibold text-navy">{doctor.name}</h3>
              <p className="text-sm font-semibold text-ink">
                {doctor.specialty}
              </p>
              <p className="mt-1 text-sm text-muted">
                {doctor.qualifications.join(", ")}
              </p>
              {doctor.pmdcNo && (
                <p className="mt-2 text-sm text-muted">PMDC {doctor.pmdcNo}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
