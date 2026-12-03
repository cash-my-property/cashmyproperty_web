"use client";

import { useState } from "react";
import { Check, Gift, PackageX, ShieldCheck, Sparkles } from "lucide-react";
import Dirham from "@/components/Dirham";
import { useDictionary } from "@/components/DictionaryProvider";
import { safeExternalUrl } from "@/utils/safeUrl";
import type { PublicPackageCard, PublicPackages } from "@/services/connectPublicService";

/** "Get started" → CMP Connect onboarding (env: NEXT_PUBLIC_CONNECT_ONBOARDING_URL, build time pe inline). Na ho to Contact page. */
const ONBOARDING_URL = safeExternalUrl(process.env.NEXT_PUBLIC_CONNECT_ONBOARDING_URL);

const numFmt = (n: number) => Math.round(n).toLocaleString("en-US");
const fmtRate = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

/** Dirham symbol + amount (LTR, RTL page mein bhi) */
function Money({ value, className = "", decimals = false }: { value: number; className?: string; decimals?: boolean }) {
  return (
    <span className={`inline-flex items-baseline gap-1 tabular-nums ${className}`} dir="ltr">
      <Dirham /> {decimals ? value.toFixed(2) : numFmt(value)}
    </span>
  );
}

/**
 * Listing credit packages — sab GET /packages se (qeemat, credits, VAT, bonus, yearly bachat, terms server banata hai;
 * yahan koi hisaab / static plan nahi). API na mile to saaf message, gadhe hue numbers nahi.
 */
export default function PricingClient({ packages }: { packages: PublicPackages | null }) {
  const { dict, locale } = useDictionary();
  const t = dict.pricingPage;
  const [mode, setMode] = useState<"monthly" | "yearly">("monthly");

  const hasYearly = !!packages?.yearly.length;
  const cards: PublicPackageCard[] = (mode === "yearly" && hasYearly ? packages?.yearly : packages?.monthly) || [];
  const rate = packages?.rates?.aedPerCredit;
  // Toggle pe "(−5%)" — yearly plans ki asal bachat se (sab barabar hon to wahi, warna sab se zyada)
  const yearlyPct = Math.max(0, ...(packages?.yearly || []).map((c) => c.comparison?.savingPct || 0));
  const withRate = (s: string) => (rate != null ? s.replace("{rate}", fmtRate(rate)) : "");
  const ctaHref = (key: string) => {
    if (!ONBOARDING_URL) return `/${locale}/contact`;
    const u = new URL(ONBOARDING_URL);
    u.searchParams.set("plan", key); // backend: links plan `key` par (jaise pro-yearly)
    return u.toString();
  };

  return (
    <main className="flex-1 bg-[#F4F5F7] dark:bg-[#091711] min-h-screen pt-28 sm:pt-32 pb-20 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        {/* Hero */}
        <header className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#5CD284]/40 bg-[#5CD284]/10 text-[#1A3626] dark:text-[#5CD284] text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" /> {t.tag}
          </span>
          <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#1A3626] dark:text-white">{t.title}</h1>
          {rate != null && <p className="mt-3 text-gray-600 dark:text-gray-300 text-sm sm:text-base leading-relaxed">{withRate(t.subtitle)}</p>}

          {hasYearly && (
            <div role="tablist" className="mt-7 inline-flex gap-1 p-1 rounded-2xl bg-white dark:bg-[#102418] border border-gray-200 dark:border-[#1A3626] shadow-sm">
              {(["monthly", "yearly"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => setMode(m)}
                  className={`px-4 sm:px-5 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                    mode === m
                      ? "bg-[#1A3626] text-white dark:bg-[#5CD284] dark:text-[#0A1C12] shadow"
                      : "text-gray-600 dark:text-gray-300 hover:text-[#1A3626] dark:hover:text-[#5CD284]"
                  }`}
                >
                  {m === "monthly" ? t.monthly : yearlyPct ? t.yearly.replace("{pct}", fmtRate(yearlyPct)) : t.yearly.replace(/\s*\(.*\)$/, "")}
                </button>
              ))}
            </div>
          )}
        </header>

        {!cards.length ? (
          <div className="max-w-lg mx-auto flex flex-col items-center gap-3 text-center bg-white dark:bg-[#102418] rounded-3xl border border-gray-100 dark:border-[#1A3626] p-10" role="status">
            <PackageX className="w-10 h-10 text-gray-300" />
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">{t.unavailable}</p>
          </div>
        ) : (
          <section className={`grid grid-cols-1 gap-6 lg:gap-7 items-stretch ${cards.length >= 3 ? "lg:grid-cols-3" : cards.length === 2 ? "md:grid-cols-2 max-w-4xl mx-auto" : "max-w-md mx-auto"}`}>
            {cards.map((p) => {
              const pr = p.pricing;
              const yearly = p.billingPeriod === "YEARLY";
              const muted = p.featured ? "text-white/70" : "text-gray-500 dark:text-gray-400";
              const bonusTotal = pr.credits.bonusPerMonth * pr.credits.bonusMonths;
              const rows: [string, React.ReactNode][] = [
                [t.monthlyCredits, numFmt(pr.credits.perMonth)],
                [t.bonusCredits, bonusTotal ? t.bonusValue.replace("{credits}", numFmt(pr.credits.bonusPerMonth)).replace("{months}", String(pr.credits.bonusMonths)) : "—"],
                [t.contract, t.contractValue],
                [t.totalCredits, numFmt(pr.credits.firstYear)],
                ...(rate != null ? [[t.pricePerCredit, <Money key="ppc" value={rate} decimals={!Number.isInteger(rate)} />] as [string, React.ReactNode]] : []),
                [t.totalInclVat, <Money key="vat" value={pr.year.total} />],
              ];
              return (
                <article
                  key={p.id}
                  className={`relative flex flex-col rounded-3xl p-7 border transition-shadow ${
                    p.featured
                      ? "bg-[#1A3626] text-white border-[#c9a14b] shadow-2xl shadow-[#1A3626]/30 lg:-translate-y-3"
                      : "bg-white dark:bg-[#102418] text-gray-900 dark:text-white border-gray-100 dark:border-[#1A3626] shadow-sm hover:shadow-lg"
                  }`}
                >
                  {p.featured && p.badgeText && (
                    <span className="absolute -top-3.5 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 inline-flex items-center gap-1 px-3.5 py-1 rounded-full bg-[#c9a14b] text-[#1A3626] text-xs font-extrabold whitespace-nowrap shadow">
                      <Sparkles className="w-3.5 h-3.5" /> {p.badgeText}
                    </span>
                  )}
                  <p className={`text-sm font-extrabold uppercase tracking-[0.12em] ${p.featured ? "text-[#c9a14b]" : "text-[#1A3626] dark:text-[#5CD284]"}`}>{p.name}</p>
                  {p.audience && <p className={`mt-1 text-sm ${muted}`}>{p.audience}</p>}

                  <div className="mt-6 flex items-baseline gap-2 flex-wrap">
                    {/* Jo gaahak asal mein deta hai: VAT-inclusive plan pe total, warna net (VAT alag) */}
                    <Money value={pr.price.vatIncluded ? pr.price.total : pr.price.net} className="text-4xl font-extrabold tracking-tight" />
                    <span className={`text-sm font-medium ${muted}`}>{yearly ? t.perYear : t.perMonth}</span>
                  </div>
                  <p className={`mt-1 text-xs ${muted}`}>
                    {yearly && p.comparison ? (
                      <>
                        {t.yearlyNote.split("{amount}")[0].replace("{pct}", fmtRate(p.comparison.savingPct || 0))}
                        <Money value={p.comparison.twelveMonths} />
                        {t.yearlyNote.split("{amount}")[1]}
                      </>
                    ) : t.billedMonthly}
                    {" · "}{(pr.price.vatIncluded ? t.vatIncluded : t.vatExcluded).replace("{pct}", fmtRate(pr.vatPct))}
                  </p>

                  {bonusTotal > 0 && (
                    <p className={`mt-4 inline-flex self-start items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold ${p.featured ? "bg-[#5CD284]/20 text-[#5CD284]" : "bg-[#5CD284]/12 text-[#1A3626] dark:text-[#5CD284]"}`}>
                      <Gift className="w-3.5 h-3.5" /> +{numFmt(bonusTotal)} {t.bonusCredits.toLowerCase()}
                    </p>
                  )}

                  {!!p.highlights?.length && (
                    <ul className="mt-5 flex flex-col gap-2 text-sm">
                      {p.highlights.map((h, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className={`w-4 h-4 mt-0.5 shrink-0 ${p.featured ? "text-[#5CD284]" : "text-[#1A3626] dark:text-[#5CD284]"}`} strokeWidth={3} /> {h}
                        </li>
                      ))}
                    </ul>
                  )}

                  <ul className={`mt-6 divide-y text-sm ${p.featured ? "divide-white/10 border-t border-white/10" : "divide-gray-100 dark:divide-[#1A3626] border-t border-gray-100 dark:border-[#1A3626]"}`}>
                    {rows.map(([label, value]) => (
                      <li key={label} className="flex items-center justify-between gap-3 py-3">
                        <span className={muted}>{label}</span>
                        <span className="font-semibold text-end">{value}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-6">
                    {pr.effectivePerCredit != null && (
                      <>
                        <p className={`text-xs ${muted}`}>{t.effective}</p>
                        <p className="mt-0.5 text-2xl font-extrabold">
                          <Money value={pr.effectivePerCredit} decimals />
                        </p>
                      </>
                    )}
                    <a
                      href={ctaHref(p.key)}
                      className={`mt-5 w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                        p.featured
                          ? "bg-[#5CD284] text-[#0A1C12] hover:bg-[#4cb870]"
                          : "bg-[#1A3626] text-white hover:bg-[#12261b] dark:bg-[#5CD284] dark:text-[#0A1C12] dark:hover:bg-[#4cb870]"
                      }`}
                    >
                      {t.cta}
                    </a>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* Terms — admin settings (packageTerms) se */}
        {!!packages?.terms.length && (
          <section className="mt-16 max-w-4xl mx-auto">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1A3626] dark:text-white mb-4">{t.termsTitle}</h2>
            <ol className="bg-white dark:bg-[#102418] rounded-3xl border border-gray-100 dark:border-[#1A3626] p-6 sm:p-7 flex flex-col gap-3.5">
              {packages.terms.map((term, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
                  <span className="mt-0.5 w-5 h-5 shrink-0 rounded-full bg-[#5CD284]/15 text-[#1A3626] dark:text-[#5CD284] flex items-center justify-center">
                    <Check className="w-3 h-3" strokeWidth={3} />
                  </span>
                  {term}
                </li>
              ))}
            </ol>
          </section>
        )}

        {rate != null && <p className="mt-10 text-center text-xs text-gray-500 dark:text-gray-400">{withRate(t.footer)}</p>}
      </div>
    </main>
  );
}
