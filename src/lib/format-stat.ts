import type { Stat } from "@/data/site-data";

const grouped = new Intl.NumberFormat("en-PK");
const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const UNIT: Record<string, number> = { K: 1e3, M: 1e6, B: 1e9, T: 1e12 };

/**
 * A number as short as possible without changing it: compact notation
 * (860K, 2M) only when it is exact, otherwise the full grouped number
 * (1,234,567). Figures come from the client and are never rounded
 * (CLAUDE.md rule 2).
 */
export function formatExact(value: number): string {
  const short = compact.format(value);
  const match = /^(-?[\d.]+)([KMBT])?$/.exec(short);
  if (match) {
    const back = Number(match[1]) * (match[2] ? UNIT[match[2]] : 1);
    if (Math.abs(back - value) < 1e-9) return short;
  }
  return grouped.format(value);
}

/**
 * One in-between frame of a count-up (aria-hidden, never the final text):
 * compact and rounded so the width stays steady while it runs.
 */
export function formatStatFrame(
  stat: Pick<Stat, "value" | "display">,
  value: number,
): string {
  const number = compact.format(value);
  return stat.display.includes("{n}")
    ? stat.display.replace("{n}", number)
    : number;
}

/**
 * How a stat's number is shown. A `display` template with "{n}" (e.g. "{n}+"
 * for computed years) wraps the number; otherwise the number is formatted
 * from `value`, never copied from `display`.
 */
export function formatStat(
  stat: Pick<Stat, "value" | "display">,
  value = stat.value,
): string {
  const number = formatExact(value);
  return stat.display.includes("{n}")
    ? stat.display.replace("{n}", number)
    : number;
}
