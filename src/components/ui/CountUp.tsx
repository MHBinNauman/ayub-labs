"use client";

import { cubicBezier, inView } from "motion";
import { useEffect, useRef } from "react";
import { formatStat, formatStatFrame } from "@/lib/format-stat";

const DURATION_MS = 600;
const ease = cubicBezier(0.22, 1, 0.36, 1);

type CountUpProps = {
  value: number;
  /** Text after the number, e.g. "+ years". */
  suffix?: string;
  /**
   * A stat's display template (site-data `stats[].display`, e.g. "{n}+").
   * When given, the number is formatted with formatStat: compact only when
   * exact (860K), never rounded.
   */
  display?: string;
  /** Share of the number that must be visible before it counts. */
  amount?: number;
};

/**
 * A number that counts up from 0 the first time it scrolls into view.
 *
 * The server HTML holds the final value, and screen readers always hear only
 * that (the counting copy is aria-hidden). Like Reveal, it only animates when
 * it starts below the fold and the visitor has not asked for reduced motion,
 * so a number already on screen never flickers, and a "0" is never what
 * ships. Runs once.
 */
export function CountUp({
  value,
  suffix = "",
  display,
  amount = 0.5,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const stat = display === undefined ? null : { value, display };
  const finalText = stat ? formatStat(stat) : String(value);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (element.getBoundingClientRect().top < window.innerHeight) return;

    const template = display === undefined ? null : { value, display };
    const frameText = (n: number) =>
      template ? formatStatFrame(template, n) : String(n);
    const final = template ? formatStat(template) : String(value);
    let frame = 0;
    element.textContent = frameText(0);

    const stop = inView(
      element,
      () => {
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min((now - start) / DURATION_MS, 1);
          element.textContent =
            progress < 1
              ? frameText(Math.round(ease(progress) * value))
              : final;
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { amount },
    );

    return () => {
      stop();
      cancelAnimationFrame(frame);
      element.textContent = final;
    };
  }, [value, display, amount]);

  return (
    <>
      <span aria-hidden="true">
        <span ref={ref} className="tabular-nums">
          {finalText}
        </span>
        {suffix}
      </span>
      <span className="sr-only">
        {finalText}
        {suffix}
      </span>
    </>
  );
}
