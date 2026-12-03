"use client";

import { useEffect, useState } from "react";
import { Sparkles, Star } from "lucide-react";
import PropertyGridCard from "@/components/listings/PropertyGridCard";
import { useDictionary } from "@/components/DictionaryProvider";
import connectPublicService, { type PublicListingCard } from "@/services/connectPublicService";

/**
 * Community page strips (backend spec):
 *   "Spotlight this week"     → GET /listings?placement=SPOTLIGHT&location=…
 *   "Featured in <community>" → GET /listings?placement=PAID&location=…  (Spotlight wale yahan dobara nahi)
 * Khaali strip render nahi hoti ("Empty = hide the strip").
 */
export default function PlacementStrip({ location, purpose }: { location: string; purpose?: string }) {
  const { dict, locale } = useDictionary();
  const t = dict.placementBadges;
  const key = `${location}|${purpose || ""}`;
  const [state, setState] = useState<{ key: string; spotlight: PublicListingCard[]; featured: PublicListingCard[] } | null>(null);

  useEffect(() => {
    let alive = true;
    const get = (placement: string) =>
      connectPublicService.getListings({ placement, location, purpose, limit: 8 }).then((r) => r.data || []).catch(() => [] as PublicListingCard[]);
    Promise.all([get("SPOTLIGHT"), get("PAID")]).then(([spotlight, paid]) => {
      if (!alive) return;
      const seen = new Set(spotlight.map((l) => l.id));
      setState({ key, spotlight, featured: paid.filter((l) => !seen.has(l.id)) });
    });
    return () => { alive = false; };
  }, [key, location, purpose]);

  const cur = state?.key === key ? state : null;
  if (!cur || (!cur.spotlight.length && !cur.featured.length)) return null;

  return (
    <>
      <StripRow title={t.stripSpotlight} items={cur.spotlight} locale={locale} icon={<Sparkles className="w-5 h-5 text-[#182331] dark:text-white" />} />
      <StripRow title={t.stripTitle.replace("{location}", location)} items={cur.featured} locale={locale} icon={<Star className="w-5 h-5 text-[#c9a14b]" />} />
    </>
  );
}

function StripRow({ title, items, locale, icon }: { title: string; items: PublicListingCard[]; locale: string; icon: React.ReactNode }) {
  if (!items.length) return null;
  return (
    <section className="mb-8" aria-label={title}>
      <h2 className="flex items-center gap-2 text-lg sm:text-xl font-extrabold text-[#1A3626] dark:text-white mb-4">
        {icon}
        {title}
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
