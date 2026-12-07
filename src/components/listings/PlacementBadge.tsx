"use client";

import { Crown, Gem, Star, Zap } from "lucide-react";
import { useDictionary } from "@/components/DictionaryProvider";
import type { ListingPlacement } from "@/services/connectPublicService";

/**
 * Paid placement badge (backend `placement` on every listing card + detail):
 * SPOTLIGHT (weekly community auction winner) › PREMIUM › FEATURED › BOOST (Smart Boost). null → kuch nahi.
 */
const STYLES: Record<ListingPlacement, { cls: string; Icon: typeof Crown }> = {
  SPOTLIGHT: { cls: "bg-gradient-to-r from-[#c9a14b] to-[#e8c977] text-[#1A3626] border-[#f3dc9b]/60", Icon: Crown },
  PREMIUM: { cls: "bg-[#1A3626]/90 text-[#e8c977] border-[#c9a14b]/50", Icon: Gem },
  FEATURED: { cls: "bg-[#5CD284] text-[#0A1C12] border-white/30", Icon: Star },
  BOOST: { cls: "bg-white/90 text-[#1A3626] border-white/60", Icon: Zap },
};

export const isPlacement = (v: unknown): v is ListingPlacement => typeof v === "string" && v in STYLES;

/**
 * Listing ke badges (backend 9044586): Spotlight sirf `placements[]` mein aata hai, `placement` = tier (PREMIUM / FEATURED / STANDARD).
 * Spotlight ho to pehle Spotlight, phir tier badge — e.g. ["SPOTLIGHT","PREMIUM"] → Spotlight + Premium. Kuch na ho to null.
 */
export const hasListingBadges = (item: { placement?: unknown; placements?: unknown } | null | undefined) =>
  (Array.isArray(item?.placements) && item.placements.includes("SPOTLIGHT")) || isPlacement(item?.placement);

export function ListingPlacementBadges({ item, size = "sm" }: { item: { placement?: unknown; placements?: unknown } | null | undefined; size?: "sm" | "md" }) {
  if (!hasListingBadges(item)) return null;
  const spotlight = Array.isArray(item?.placements) && item.placements.includes("SPOTLIGHT");
  const tier = item?.placement === "SPOTLIGHT" ? null : (item?.placement as string | null | undefined);
  return (
    <>
      {spotlight && <PlacementBadge placement="SPOTLIGHT" size={size} />}
      <PlacementBadge placement={tier} size={size} />
    </>
  );
}

export default function PlacementBadge({ placement, size = "sm" }: { placement?: string | null; size?: "sm" | "md" }) {
  const { dict } = useDictionary();
  if (!isPlacement(placement)) return null;
  const { cls, Icon } = STYLES[placement];
  const label = (dict.placementBadges as Record<string, string>)[placement] || placement;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-extrabold uppercase tracking-wider shadow-sm backdrop-blur-md whitespace-nowrap ${cls} ${
        size === "md" ? "px-3 py-1 text-[11px]" : "px-2.5 py-1 text-[10px]"
      }`}
    >
      <Icon className={size === "md" ? "w-3.5 h-3.5" : "w-3 h-3"} strokeWidth={2.5} />
      {label}
    </span>
  );
}
