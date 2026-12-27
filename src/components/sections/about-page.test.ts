/**
 * The rebuilt /about sections, rendered with the real site data.
 */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  brandTokens,
  contact,
  doctors,
  founder,
  history,
  stats,
} from "@/data/site-data";
import { composite, contrastRatio } from "@/lib/contrast";
import { aboutPeopleJsonLd } from "@/lib/seo";
import { shownStats, yearsServing } from "@/lib/site";
import { statIcon } from "@/lib/stat-icons";
import { DoctorsSection } from "./DoctorsSection";
import { FacilitiesGallery } from "./FacilitiesGallery";
import { FounderMessage } from "./FounderMessage";
import { HistorySection } from "./HistorySection";
import { StatsBand } from "./StatsBand";

const render = (element: Parameters<typeof renderToStaticMarkup>[0]) =>
  renderToStaticMarkup(element);

const years = stats.find((stat) => stat.id === "years")!;

describe("years stat", () => {
  it("matches yearsServing(), so /about and the homepage agree", () => {
    expect(years.value).toBe(yearsServing()?.years);
  });
});

describe("HistorySection", () => {
  const html = render(createElement(HistorySection, { years }));

  it("renders the history paragraphs and both numbers as tel: links", () => {
    for (const paragraph of history.paragraphs) {
      expect(html).toContain(paragraph.replaceAll("&", "&amp;"));
    }
    expect(html).toContain(`href="tel:${contact.landline.e164}"`);
    expect(html).toContain(`href="tel:${contact.mobile.e164}"`);
  });

  it("puts the final years figure in the server HTML, never 0", () => {
    expect(html).toContain(`${years.value}+`);
    expect(html).toContain(years.label);
    expect(html).not.toMatch(/>0\+?</);
  });

  it("drops the tab without a years stat", () => {
    expect(
      render(createElement(HistorySection, { years: null })),
    ).not.toContain(years.label);
  });
});

describe("FounderMessage", () => {
  const html = render(createElement(FounderMessage));

  it("shows the founder, his qualifications and the approved message", () => {
    expect(html).toContain(founder.name);
    for (const q of founder.qualifications) expect(html).toContain(q);
    for (const role of founder.formerRoles) expect(html).toContain(role.title);
    expect(html).toContain("<blockquote");
    expect(html).toContain(founder.honours);
  });

  it("uses old-site wording for the unconfirmed institute names", () => {
    expect(html).not.toContain("Institute of Transfusion");
  });
});

describe("StatsBand", () => {
  const html = render(createElement(StatsBand, { stats }));

  it("shows only show:true stats, formatted from value", () => {
    for (const stat of shownStats) expect(html).toContain(stat.label);
    expect(html).toContain("860K");
    expect(html).toContain("2M");
    const held = stats.filter((stat) => !stat.show);
    for (const stat of held) expect(html).not.toContain(stat.label);
    expect(html).toContain("Figures provided by");
  });

  it("every stat icon is mapped", () => {
    for (const stat of stats) expect(statIcon(stat.icon)).not.toBeNull();
  });

  it("white/80 text passes AA on both ends of the gradient", () => {
    for (const end of [brandTokens.colors.navy, brandTokens.colors.logoBlue]) {
      const text = composite("#FFFFFF", 0.8, end);
      expect(contrastRatio(text, end)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("DoctorsSection", () => {
  const html = render(createElement(DoctorsSection, { doctors }));

  it("lists every doctor with a monogram, never the founder", () => {
    for (const doctor of doctors) {
      expect(html).toContain(doctor.name);
      expect(html).toContain(`>${doctor.initials}<`);
    }
    expect(html).not.toContain(founder.name);
    expect(html).toContain('id="doctors"');
    expect(html).toContain("Doctors on Board");
  });

  it("links related services", () => {
    expect(html).toContain('href="/services/haematology"');
    expect(html).toContain('href="/services/dermatology"');
  });
});

describe("FacilitiesGallery", () => {
  it("renders three tiles that open a dialog", () => {
    const html = render(createElement(FacilitiesGallery));
    expect(html.match(/aria-haspopup="dialog"/g)).toHaveLength(3);
    expect(html).toContain("<dialog");
  });
});

describe("aboutPeopleJsonLd", () => {
  const data = aboutPeopleJsonLd() as { "@graph": Record<string, unknown>[] };
  const [organization, ...physicians] = data["@graph"];

  it("adds the founder to the organisation as a Person", () => {
    expect(organization.founder).toMatchObject({
      "@type": "Person",
      name: founder.name,
      jobTitle: founder.role,
    });
  });

  it("lists each doctor as a Physician with a clean specialty mapping", () => {
    expect(physicians).toHaveLength(doctors.length);
    expect(physicians[0]).toMatchObject({
      "@type": "Physician",
      name: doctors[0].name,
      medicalSpecialty: ["https://schema.org/Hematologic"],
    });
  });

  it("leaves medicalSpecialty out when it does not map", () => {
    const [, physician] = (
      aboutPeopleJsonLd({
        founder,
        doctors: [{ ...doctors[0], specialty: "Aesthetics" }],
      }) as { "@graph": Record<string, unknown>[] }
    )["@graph"];
    expect(physician).not.toHaveProperty("medicalSpecialty");
  });
});
