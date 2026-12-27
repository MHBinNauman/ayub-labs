/**
 * Stats, doctors and testimonials are hidden while their lists are empty.
 * These render them with sample data so they are known to work the day the
 * client supplies real entries. Sample data lives only in this test.
 */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DoctorsSection } from "./DoctorsSection";
import { FaqSection } from "./FaqSection";
import { StatsSection } from "./StatsSection";
import { TestimonialsSection } from "./TestimonialsSection";

describe("FaqSection", () => {
  it("renders nothing, not even structured data, without FAQs", () => {
    expect(renderToStaticMarkup(createElement(FaqSection, { faqs: [] }))).toBe(
      "",
    );
  });

  it("renders the questions together with matching FAQPage data", () => {
    const html = renderToStaticMarkup(
      createElement(FaqSection, {
        faqs: [{ question: "Sample question?", answer: "Sample answer." }],
      }),
    );
    expect(html).toContain("Sample question?");
    expect(html).toContain("Sample answer.");
    expect(html).toContain('"@type":"FAQPage"');
  });
});

const render = (element: Parameters<typeof renderToStaticMarkup>[0]) =>
  renderToStaticMarkup(element);

describe("flag-gated sections", () => {
  it("render nothing for empty lists", () => {
    expect(render(createElement(StatsSection, { stats: [] }))).toBe("");
    expect(render(createElement(DoctorsSection, { doctors: [] }))).toBe("");
    expect(
      render(createElement(TestimonialsSection, { testimonials: [] })),
    ).toBe("");
  });

  const sampleStat = {
    id: "sample",
    value: 12345,
    display: "{n}+",
    label: "Sample label",
    icon: "Users",
    source: "old-site",
    clientConfirmed: false,
    show: true,
  } as const;

  it("render shown stats with grouped numbers and their template", () => {
    const html = render(
      createElement(StatsSection, {
        stats: [
          sampleStat,
          { ...sampleStat, id: "held", label: "Held label", show: false },
        ],
      }),
    );
    expect(html).toContain("12,345+");
    expect(html).toContain("Sample label");
    expect(html).not.toContain("Held label");
  });

  it("render nothing when no stat is shown", () => {
    expect(
      render(
        createElement(StatsSection, {
          stats: [{ ...sampleStat, show: false }],
        }),
      ),
    ).toBe("");
  });

  it("render a doctor without a photo as a monogram, without PMDC", () => {
    const html = render(
      createElement(DoctorsSection, {
        doctors: [
          {
            slug: "sample-name",
            name: "Sample Name",
            specialty: "Sample specialty",
            qualifications: ["Sample qualification"],
            roles: ["Sample role"],
            serviceSlugs: [],
            photo: null,
            initials: "SN",
            pmdcNo: null,
          },
        ],
      }),
    );
    expect(html).toContain("Sample Name");
    expect(html).toContain(">SN<");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("PMDC");
  });

  it("render a testimonial with its source", () => {
    const html = render(
      createElement(TestimonialsSection, {
        testimonials: [
          { quote: "Sample quote", author: "Sample author", source: "google" },
        ],
      }),
    );
    expect(html).toContain("Sample quote");
    expect(html).toContain("Google review");
  });
});
