import { describe, expect, it } from "vitest";
import { formatExact, formatStat } from "./format-stat";

describe("formatExact", () => {
  it.each([
    [860_000, "860K"],
    [2_000_000, "2M"],
    [1_200_000, "1.2M"],
    [10, "10"],
  ])("uses compact notation when it is exact (%d → %s)", (value, out) => {
    expect(formatExact(value)).toBe(out);
  });

  it.each([
    [1_234_567, "1,234,567"],
    [12_345, "12,345"],
    [860_450, "860,450"],
  ])("never rounds: falls back to the full number (%d → %s)", (value, out) => {
    expect(formatExact(value)).toBe(out);
  });
});

describe("formatStat", () => {
  it("fills a {n} template", () => {
    expect(formatStat({ value: 10, display: "{n}+" })).toBe("10+");
  });

  it("formats from value, not from the display string", () => {
    expect(formatStat({ value: 860_000, display: "860 thousand" })).toBe(
      "860K",
    );
  });

  it("formats an in-between count-up value the same way", () => {
    expect(formatStat({ value: 10, display: "{n}+" }, 4)).toBe("4+");
  });
});
