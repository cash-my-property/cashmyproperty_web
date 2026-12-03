"use client";

import { useEffect, useState } from "react";
import { Crown } from "lucide-react";
import PropertyGridCard from "@/components/listings/PropertyGridCard";
import { useDictionary } from "@/components/DictionaryProvider";
import connectPublicService, { type PublicListingCard } from "@/services/connectPublicService";

/**
 * Community strip — GET /listings?placement=PAID&location=… (Spotlight → Premium → Featured → Boosted).
 * Sirf location filter pe dikhta hai; khaali ho to kuch render nahi hota (backend docs: "Empty = hide the strip").
 */
export default function PlacementStrip({ location, purpose }: { location: string; purpose?: string }) {
  const { dict, locale } = useDictionary();
  const t = dict.placementBadges;
  const [state, setState] = useState<{ key: string; items: PublicListingCard[] } | null>(null);
  const key = `${location}|${purpose || ""}`;

  useEffect(() => {
    let alive = true;
    connectPublicService
      .getListings({ placement: "PAID", location, purpose, limit: 8 })
      .then((res) => { if (alive) setState({ key, items: res.data || [] }); })
      .catch(() => { if (alive) setState({ key, items: [] }); });
    return () => { alive = false; };
  }, [key, location, purpose]);

  const items = state?.key === key ? state.items : [];
  if (!items.length) return null;

  return (
    <section className="mb-8" aria-label={t.stripTitle.replace("{location}", location)}>
      <h2 className="flex items-center gap-2 text-lg sm:text-xl font-extrabold text-[#1A3626] dark:text-white mb-4">
        <Crown className="w-5 h-5 text-[#c9a14b]" />
        {t.stripTitle.replace("{location}", location)}
      </h2>
      <div className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-3 -mx-1 px-1">
        {items.map((item) => (
          <div key={item.id} className="snap-start shrink-0 w-[85%] sm:w-[340px]">
            <PropertyGridCard item={item} locale={locale} />
          </div>
        ))}
      </div>
    </section>
  );
}
