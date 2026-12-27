import type { Metadata } from "next";
import { pageTitles } from "@/lib/page-titles";
import { ContactCTA } from "@/components/sections/ContactCTA";
import { DoctorsSection } from "@/components/sections/DoctorsSection";
import { FacilitiesGallery } from "@/components/sections/FacilitiesGallery";
import { FounderMessage } from "@/components/sections/FounderMessage";
import { HistorySection } from "@/components/sections/HistorySection";
import {
  RegistrationTiles,
  type RegistrationTile,
} from "@/components/sections/RegistrationTiles";
import { StatsBand } from "@/components/sections/StatsBand";
import { PageBanner } from "@/components/ui";
import { brand, doctors, media } from "@/data/site-data";
import { routes } from "@/lib/nav";
import {
  aboutPeopleJsonLd,
  breadcrumbJsonLd,
  JsonLd,
  pageMetadata,
} from "@/lib/seo";
import {
  branchNames,
  cities,
  joinList,
  resolvedFeatures,
  shownStats,
  verifiedRegistrations,
} from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: pageTitles.about,
  description: brand.aboutDraft,
  path: routes.about,
});

const crumbs = [
  { label: "Home", href: "/" },
  { label: "About", href: routes.about },
];

const tiles: RegistrationTile[] = verifiedRegistrations.map((registration) => ({
  id: registration.id,
  short: registration.short,
  name: registration.name,
  claim: registration.claim,
  explainer: registration.explainer,
  logo: registration.logo,
  covers: branchNames(registration.appliesTo),
  registrationNo: registration.registrationNo,
}));

/** The banner's one line, from facts in site-data.ts. */
const intro = brand.foundedYear.verified
  ? `Serving patients in ${joinList(cities)} since ${brand.foundedYear.value}.`
  : `Serving patients in ${joinList(cities)}.`;

/** The computed years stat for the history photo's tab, if it is shown. */
const years = shownStats.find((stat) => stat.id === "years") ?? null;

export default function AboutPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd data={aboutPeopleJsonLd()} />
      <PageBanner
        crumbs={[crumbs[0], { label: crumbs[1].label }]}
        title={`About ${brand.shortName}`}
        intro={intro}
        media={media.banners.about}
      />
      <HistorySection years={years} />
      <FounderMessage />
      {resolvedFeatures.statsSection && <StatsBand stats={shownStats} />}
      {resolvedFeatures.doctorsSection && <DoctorsSection doctors={doctors} />}
      <FacilitiesGallery />
      <RegistrationTiles tiles={tiles} />
      <ContactCTA />
    </>
  );
}
