/**
 * Lucide icons that `stats[].icon` in site-data.ts may name. An explicit map
 * (like service-icons.ts) so only these reach the bundle. The unit test fails
 * until every stat's icon is listed.
 */
import {
  Award,
  HeartPulse,
  TestTube,
  Users,
  type LucideIcon,
} from "lucide-react";

export const statIcons: Record<string, LucideIcon> = {
  Award,
  HeartPulse,
  TestTube,
  Users,
};

/** The icon component for a stat, or null if the name is not mapped. */
export function statIcon(name: string): LucideIcon | null {
  return Object.hasOwn(statIcons, name) ? statIcons[name] : null;
}
