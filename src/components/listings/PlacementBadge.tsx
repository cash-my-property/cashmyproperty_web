"use client";

import { Sparkles, Zap } from "lucide-react";
import { useDictionary } from "@/components/DictionaryProvider";
import type { ListingPlacement } from "@/services/connectPublicService";

/**
 * Paid placements — PF jaisa (backend 3e0720f): `placements[]` = saare active tiers (oonchi pehle), khaali = standard.
 * Do alag jagah, har jagah sirf EK:
 *   1. Image pill (upar-left): SPOTLIGHT → "Spotlight", warna BOOST → "Boosted"
 *   2. Tier label (card body upar-right, chhota muted): PREMIUM → "Premium", warna FEATURED → "Featured"
 * Is liye Spotlight + Premium ek saath dikh sakte hain.
 */
const ALL: ListingPlacement[] = ["SPOTLIGHT", "PREMIUM", "FEATURED", "BOOST"];

// Naya `placements[]`; purane response mein sirf `placement` (sab se oonchi) — us se kaam chala lo
export function placementsOf(item: { placements?: unknown; placement?: unknown } | null | undefined): ListingPlacement[] {
  const raw = Array.isArray(item?.placements) ? item.placements : item?.placement ? [item.placement] : [];
  return raw.filter((p): p is ListingPlacement => ALL.includes(p as ListingPlacement));
}

const label = (dict: { placementBadges?: Record<string, string> }, p: ListingPlacement) =>
  (dict.placementBadges as Record<string, string> | undefined)?.[p] || p;

/** Image ke upar wala pill — Spotlight (ink) ya Boosted (white); dono na hon to null */
export function PlacementImagePill({ placements }: { placements: ListingPlacement[] }) {
  const { dict } = useDictionary();
  const p = placements.includes("SPOTLIGHT") ? "SPOTLIGHT" : placements.includes("BOOST") ? "BOOST" : null;
  if (!p) return null;
  const spot = p === "SPOTLIGHT";
  const Icon = spot ? Sparkles : Zap;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold leading-none whitespace-nowrap shadow-sm border ${
        spot ? "bg-[#182331] text-white border-white/15" : "bg-white/90 text-[#182331] border-black/5 backdrop-blur-md"
      }`}
    >
      <Icon className="w-3 h-3" strokeWidth={2.5} fill={spot ? "currentColor" : "none"} />
      {label(dict, p)}
    </span>
  );
}

/** Card body ka tier label — Premium ya Featured (chhota muted text); dono na hon to null */
export function PlacementTierLabel({ placements, className = "" }: { placements: ListingPlacement[]; className?: string }) {
  const { dict } = useDictionary();
  const p = placements.includes("PREMIUM") ? "PREMIUM" : placements.includes("FEATURED") ? "FEATURED" : null;
  if (!p) return null;
  return <span className={`text-[11px] font-semibold text-[#718095] dark:text-gray-400 ${className}`}>{label(dict, p)}</span>;
}
