import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import * as siteData from "@/data/site-data";
import {
  findMissingMediaFiles,
  findSiteDataIssues,
  validateMediaFiles,
  validateSiteData,
} from "./validate";

type Data = typeof siteData;
type Mutable<T> = { -readonly [K in keyof T]: Mutable<T[K]> };

/** Issues for a deep copy of the real data after `mutate` has broken it. */
function issuesAfter(mutate: (data: Mutable<Data>) => void): string[] {
  const copy = structuredClone({ ...siteData }) as Mutable<Data>;
  mutate(copy);
  return findSiteDataIssues(copy);
}

describe("validateSiteData", () => {
  it("accepts the real site data", () => {
    expect(findSiteDataIssues()).toEqual([]);
    expect(() => validateSiteData()).not.toThrow();
  });

  it("throws one error that lists every issue", () => {
    const copy = structuredClone({ ...siteData }) as Mutable<Data>;
    copy.branches[0].phones[0] = "051-8448533";
    copy.services[1].slug = copy.services[0].slug;
    expect(() => validateSiteData(copy)).toThrowError(
      /failed validation \(2 issues\)/,
    );
  });

  it.each(["051-8448533", "03225135060", "+92 322 5135060", "923225135060"])(
    "rejects a branch phone that is not E.164 (%s)",
    (phone) => {
      const issues = issuesAfter((data) => {
        data.branches[0].phones[0] = phone;
      });
      expect(issues).toEqual([
        expect.stringMatching(
          /^branches\[0\]\.phones\[0\]: phone must be E\.164/,
        ),
      ]);
    },
  );

  it.each(["", "   "])("rejects a photo with empty alt text (%j)", (alt) => {
    const issues = issuesAfter((data) => {
      data.media.banners.locations.alt = alt;
    });
    expect(issues).toEqual([
      "media.banners.locations.alt: alt text must not be empty",
    ]);
  });

  it.each(["Image of a lab", "A photo of a lab", "picture of a lab"])(
    "rejects alt text that starts like %j",
    (alt) => {
      const issues = issuesAfter((data) => {
        data.media.hero[0].alt = alt;
      });
      expect(issues).toEqual([
        expect.stringMatching(/^media\.hero\[0\]\.alt: alt text says/),
      ]);
    },
  );

  it("rejects a photo that was never processed", () => {
    const issues = issuesAfter((data) => {
      data.media.banners.services.src = "/images/stock/optimized/nope.jpg";
    });
    expect(issues).toEqual([
      expect.stringMatching(/^media\.banners\.services\.src: .*pnpm images/),
    ]);
  });

  it("rejects an original instead of its optimised copy", () => {
    const issues = issuesAfter((data) => {
      data.media.banners.services.src = "/images/stock/banner-services.jpg";
    });
    expect(issues).toEqual([
      expect.stringMatching(/^media\.banners\.services\.src: must be an optim/),
    ]);
  });

  it("rejects a kind that does not match the folder", () => {
    const issues = issuesAfter((data) => {
      data.media.banners.locations.kind = "real";
    });
    expect(issues).toEqual([
      expect.stringMatching(/^media\.banners\.locations\.kind: is "real" but/),
    ]);
  });

  it("rejects a photo for a service that does not exist", () => {
    const issues = issuesAfter((data) => {
      data.media.services["no-such-service"] = data.media.services.ecg;
    });
    expect(issues).toEqual([
      'media.services.no-such-service: unknown service slug "no-such-service"',
    ]);
  });

  it("rejects a hero without exactly 3 slides", () => {
    const issues = issuesAfter((data) => {
      data.media.hero.pop();
    });
    expect(issues).toEqual(["media.hero: the hero needs exactly 3 slides"]);
  });

  it("rejects a nav link listed twice", () => {
    const issues = issuesAfter((data) => {
      data.navigation.navItems.push({ label: "Home again", href: "/" });
    });
    expect(issues).toEqual([
      expect.stringMatching(
        /^navigation\.navItems\[\d+\].*duplicate nav link "\/"/,
      ),
    ]);
  });

  it("rejects a contact phone that is not E.164", () => {
    const issues = issuesAfter((data) => {
      (data.contact.mobile.e164 as string) = "0322-5135060";
    });
    expect(issues).toEqual([
      expect.stringMatching(/^contact\.mobile\.e164: phone must be E\.164/),
    ]);
  });

  it("rejects a branch whose every day is closed", () => {
    const issues = issuesAfter((data) => {
      data.branches[1].hours = {
        mon: null,
        tue: null,
        wed: null,
        thu: null,
        fri: null,
        sat: null,
        sun: null,
      };
    });
    expect(issues).toEqual(["branches[1].hours: branch has no opening hours"]);
  });

  it("rejects a branch with the hours missing", () => {
    const issues = issuesAfter((data) => {
      delete (data.branches[1] as { hours?: unknown }).hours;
    });
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatch(/^branches\[1\]\.hours: /);
  });

  it("rejects closing before opening", () => {
    const issues = issuesAfter((data) => {
      data.branches[0].hours = {
        ...data.branches[0].hours,
        mon: { open: "21:00", close: "10:00" },
      };
    });
    expect(issues).toEqual([
      "branches[0].hours.mon: open must be before close",
    ]);
  });

  it("rejects a duplicated service slug", () => {
    const issues = issuesAfter((data) => {
      data.services[5].slug = "haematology";
    });
    expect(issues).toEqual([
      'services[5]: duplicate service slug "haematology"',
    ]);
  });

  it.each([
    ["TODO", "TODO(client): write this"],
    ["lorem", "Lorem ipsum dolor sit amet"],
    ["0 K", "0 K tests performed"],
    ["0K", "Over 0K patients"],
  ])("rejects %s in a rendered string", (_name, text) => {
    const issues = issuesAfter((data) => {
      data.services[0].summary = text;
    });
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatch(
      /^services\[0\]\.summary: rendered text contains/,
    );
  });

  it("does not mistake ordinary numbers for a broken counter", () => {
    const issues = issuesAfter((data) => {
      data.services[0].summary = "More than 10 K tests and 200 M results";
    });
    expect(issues).toEqual([]);
  });

  it("ignores forbidden words in fields that are never rendered", () => {
    const issues = issuesAfter((data) => {
      data.branches[0].regulator.note = "TODO: ask the client";
      data.services[0].legacyName = "Lorem";
    });
    expect(issues).toEqual([]);
  });

  it("tolerates the unverified TODO(...) marker but not a verified one", () => {
    // The real F-8 branch carries the marker, and the real data passes.
    expect(siteData.branches[1].regulator).toMatchObject({
      value: "TODO(client)",
      verified: false,
    });

    const issues = issuesAfter((data) => {
      data.branches[1].regulator.verified = true;
    });
    expect(issues).toEqual([
      expect.stringMatching(
        /^branches\[1\]\.regulator\.value: rendered text contains "TODO"/,
      ),
    ]);
  });

  it("rejects a feature flag that is on with no data behind it", () => {
    const issues = issuesAfter((data) => {
      data.doctors = [];
      (data.features.doctorsSection as boolean) = true;
    });
    expect(issues).toEqual([
      "features.doctorsSection: is on but doctors is empty",
    ]);
  });

  it("rejects the stats flag when no stat is shown", () => {
    const issues = issuesAfter((data) => {
      data.stats.forEach((stat) => (stat.show = false));
      (data.features.statsSection as boolean) = true;
    });
    expect(issues).toEqual([
      "features.statsSection: is on but no stat has show: true",
    ]);
  });

  it("rejects a doctor without a name, qualification or role", () => {
    const issues = issuesAfter((data) => {
      data.doctors[0].name = "";
      data.doctors[0].qualifications = [];
      data.doctors[0].roles = [];
    });
    expect(issues).toEqual([
      "doctors[0].name: must not be empty",
      "doctors[0].qualifications: doctor needs a qualification",
      "doctors[0].roles: doctor needs a role",
    ]);
  });

  it("rejects a shown stat without a label or value, but not a held one", () => {
    const shown = issuesAfter((data) => {
      data.stats[1].label = "";
      data.stats[1].value = 0;
    });
    expect(shown).toEqual([
      "stats[1].label: a shown stat needs a label",
      "stats[1].value: a shown stat needs a value greater than 0",
    ]);
    const held = issuesAfter((data) => {
      data.stats[3].show = false;
      data.stats[3].label = "";
      data.stats[3].value = 0;
    });
    expect(held).toEqual([]);
  });

  it('rejects any trust claim other than "Registered"', () => {
    const issues = issuesAfter((data) => {
      (data.registrations[0].claim as string) = "Accredited";
    });
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatch(/^registrations\[0\]\.claim: /);
  });

  it("rejects a timeline entry before the founding year", () => {
    const issues = issuesAfter((data) => {
      data.timeline[0].year = data.brand.foundedYear.value - 1;
    });
    expect(issues).toEqual([
      expect.stringMatching(
        /^timeline\[0\]\.year: .* before the founding year/,
      ),
    ]);
  });

  it("rejects a timeline that is out of order", () => {
    const issues = issuesAfter((data) => {
      const founded = data.brand.foundedYear.value;
      data.timeline = [
        { year: founded + 3, title: "Later", text: "Sample.", verified: true },
        {
          year: founded + 1,
          title: "Earlier",
          text: "Sample.",
          verified: true,
        },
      ];
    });
    expect(issues).toEqual([
      "timeline[1].year: timeline must be in chronological order (oldest first)",
    ]);
  });

  it("rejects a blank or repeated FAQ", () => {
    const issues = issuesAfter((data) => {
      data.faqs = [
        { question: "Sample?", answer: "" },
        { question: "Sample?", answer: "Sample." },
      ];
    });
    expect(issues).toEqual([
      "faqs[0].answer: must not be empty",
      'faqs[1]: duplicate FAQ question "Sample?"',
    ]);
  });
});

describe("media files", () => {
  it("every photo exists on disk", () => {
    expect(
      findMissingMediaFiles((path) =>
        existsSync(join(process.cwd(), "public", path)),
      ),
    ).toEqual([]);
  });

  it("names each entry whose file is missing", () => {
    const missing = siteData.media.banners.locations.src;
    expect(findMissingMediaFiles((path) => path !== missing)).toEqual([
      `media.banners.locations.src: public${missing} does not exist`,
    ]);
    expect(() => validateMediaFiles((path) => path !== missing)).toThrowError(
      /failed validation \(1 issue\)/,
    );
  });

  it("requires the founder photo to exist", () => {
    const missing = siteData.founder.photo.src;
    expect(findMissingMediaFiles((path) => path !== missing)).toEqual([
      `founder.photo.src: public${missing} does not exist`,
    ]);
  });
});
