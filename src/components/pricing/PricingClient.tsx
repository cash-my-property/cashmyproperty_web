"use client";

import { useState } from "react";
import { Check, Gift, ShieldCheck, Sparkles } from "lucide-react";
import Dirham from "@/components/Dirham";
import { useDictionary } from "@/components/DictionaryProvider";
import { safeExternalUrl } from "@/utils/safeUrl";

/** "Get started" → CMP Connect onboarding (env: NEXT_PUBLIC_CONNECT_ONBOARDING_URL, build time pe inline). Na ho to Contact page. */
const ONBOARDING_URL = safeExternalUrl(process.env.NEXT_PUBLIC_CONNECT_ONBOARDING_URL);

/** Listing credit packages (CMP_Credit_Packages). AED 1 / credit, monthly, optional yearly prepay −5%, prices excl. 5% VAT. */
const PRICE_PER_CREDIT = 1;
const MONTHS = 12;
const UPFRONT_DISCOUNT = 0.05;
const VAT = 0.05;

type PlanKey = "starter" | "pro" | "premium";
const PLANS: { key: PlanKey; credits: number; bonus: number; bonusMonths: number; featured?: boolean }[] = [
  { key: "starter", credits: 5000, bonus: 0, bonusMonths: 0 },
  { key: "pro", credits: 7500, bonus: 900, bonusMonths: 3, featured: true },
  { key: "premium", credits: 10000, bonus: 2000, bonusMonths: 6 },
];

const numFmt = (n: number) => Math.round(n).toLocaleString("en-US");

/** Dirham symbol + amount (LTR, RTL page mein bhi) */
function Money({ value, className = "" }: { value: number; className?: string }) {
  return (
    <span className={`inline-flex items-baseline gap-1 tabular-nums ${className}`} dir="ltr">
      <Dirham /> {numFmt(value)}
    </span>
  );
}

export default function PricingClient() {
  const { dict, locale } = useDictionary();
  const t = dict.pricingPage;
  const [mode, setMode] = useState<"monthly" | "yearly">("monthly");
  const k = mode === "yearly" ? 1 - UPFRONT_DISCOUNT : 1;

  return (
    <main className="flex-1 bg-[#F4F5F7] dark:bg-[#091711] min-h-screen pt-28 sm:pt-32 pb-20 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        {/* Hero */}
        <header className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#5CD284]/40 bg-[#5CD284]/10 text-[#1A3626] dark:text-[#5CD284] text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" /> {t.tag}
          </span>
          <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#1A3626] dark:text-white">{t.title}</h1>
          <p className="mt-3 text-gray-600 dark:text-gray-300 text-sm sm:text-base leading-relaxed">{t.subtitle}</p>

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
                {m === "monthly" ? t.monthly : t.yearly}
              </button>
            ))}
          </div>
        </header>

        {/* Plans */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
          {PLANS.map((p) => {
            const plan = t.plans[p.key];
            const monthly = p.credits * PRICE_PER_CREDIT;
            const yearTotal = monthly * MONTHS;
            const totalCredits = p.credits * MONTHS + p.bonus * p.bonusMonths;
            const effective = (yearTotal / totalCredits) * k;
            return (
              <article
                key={p.key}
                className={`relative flex flex-col rounded-3xl p-7 border transition-shadow ${
                  p.featured
                    ? "bg-[#1A3626] text-white border-[#c9a14b] shadow-2xl shadow-[#1A3626]/30 lg:-translate-y-3"
                    : "bg-white dark:bg-[#102418] text-gray-900 dark:text-white border-gray-100 dark:border-[#1A3626] shadow-sm hover:shadow-lg"
                }`}
              >
                {p.featured && (
                  <span className="absolute -top-3.5 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 inline-flex items-center gap-1 px-3.5 py-1 rounded-full bg-[#c9a14b] text-[#1A3626] text-xs font-extrabold whitespace-nowrap shadow">
                    <Sparkles className="w-3.5 h-3.5" /> {t.mostPopular}
                  </span>
                )}
                <p className={`text-sm font-extrabold uppercase tracking-[0.12em] ${p.featured ? "text-[#c9a14b]" : "text-[#1A3626] dark:text-[#5CD284]"}`}>{plan.name}</p>
                <p className={`mt-1 text-sm ${p.featured ? "text-white/70" : "text-gray-500 dark:text-gray-400"}`}>{plan.for}</p>

                <div className="mt-6 flex items-baseline gap-2 flex-wrap">
                  <Money value={mode === "yearly" ? yearTotal * k : monthly} className="text-4xl font-extrabold tracking-tight" />
                  <span className={`text-sm font-medium ${p.featured ? "text-white/70" : "text-gray-500 dark:text-gray-400"}`}>{mode === "yearly" ? t.perYear : t.perMonth}</span>
                </div>
                <p className={`mt-1 text-xs ${p.featured ? "text-white/70" : "text-gray-500 dark:text-gray-400"}`}>
                  {mode === "yearly" ? (
                    <>
                      {t.yearlyNote.split("{amount}")[0]}
                      <Money value={yearTotal} />
                      {t.yearlyNote.split("{amount}")[1]}
                    </>
                  ) : t.billedMonthly}
                </p>

                {p.bonus > 0 && (
                  <p className={`mt-4 inline-flex self-start items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold ${p.featured ? "bg-[#5CD284]/20 text-[#5CD284]" : "bg-[#5CD284]/12 text-[#1A3626] dark:text-[#5CD284]"}`}>
                    <Gift className="w-3.5 h-3.5" /> +{numFmt(p.bonus * p.bonusMonths)} {t.bonusCredits.toLowerCase()}
                  </p>
                )}

                <ul className={`mt-6 divide-y text-sm ${p.featured ? "divide-white/10 border-t border-white/10" : "divide-gray-100 dark:divide-[#1A3626] border-t border-gray-100 dark:border-[#1A3626]"}`}>
                  {([
                    [t.monthlyCredits, numFmt(p.credits)],
                    [t.bonusCredits, p.bonus ? t.bonusValue.replace("{credits}", numFmt(p.bonus)).replace("{months}", String(p.bonusMonths)) : "—"],
                    [t.contract, t.contractValue],
                    [t.totalCredits, numFmt(totalCredits)],
                    [t.pricePerCredit, <Money key="ppc" value={PRICE_PER_CREDIT} />],
                    [t.totalInclVat, <Money key="vat" value={yearTotal * k * (1 + VAT)} />],
                  ] as [string, React.ReactNode][]).map(([label, value]) => (
                    <li key={label} className="flex items-center justify-between gap-3 py-3">
                      <span className={p.featured ? "text-white/70" : "text-gray-500 dark:text-gray-400"}>{label}</span>
                      <span className="font-semibold text-end">{value}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-6">
                  <p className={`text-xs ${p.featured ? "text-white/70" : "text-gray-500 dark:text-gray-400"}`}>{t.effective}</p>
                  <p className="mt-0.5 text-2xl font-extrabold tabular-nums" dir="ltr">
                    <span className="inline-flex items-baseline gap-1"><Dirham /> {effective.toFixed(2)}</span>
                  </p>
                  <a
                    href={ONBOARDING_URL || `/${locale}/contact`}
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

        {/* Terms */}
        <section className="mt-16 max-w-4xl mx-auto">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1A3626] dark:text-white mb-4">{t.termsTitle}</h2>
          <ol className="bg-white dark:bg-[#102418] rounded-3xl border border-gray-100 dark:border-[#1A3626] p-6 sm:p-7 flex flex-col gap-3.5">
            {t.terms.map((term: string, i: number) => (
              <li key={i} className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
                <span className="mt-0.5 w-5 h-5 shrink-0 rounded-full bg-[#5CD284]/15 text-[#1A3626] dark:text-[#5CD284] flex items-center justify-center">
                  <Check className="w-3 h-3" strokeWidth={3} />
                </span>
                {term}
              </li>
            ))}
          </ol>
        </section>

        <p className="mt-10 text-center text-xs text-gray-500 dark:text-gray-400">{t.footer}</p>
      </div>
    </main>
  );
}
