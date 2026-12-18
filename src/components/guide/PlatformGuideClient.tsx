"use client";

import { useState, type ComponentType } from "react";
import Link from "next/link";
import {
  UserCheck,
  Home,
  Building2,
  Zap,
  Briefcase,
  Search,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Sparkles,
  Info,
  ExternalLink,
} from "lucide-react";
import { useDictionary } from "@/components/DictionaryProvider";
import { features } from "@/config/features";
import { useConnectOnboardingUrl } from "@/config/connect";

type Step = { num: string; title: string; desc: string; tip?: string };
type SectionKey = "gettingStarted" | "findProperty" | "newProjects" | "realtime" | "professionals";
type Cell = "yes" | "no" | "connect";
type MatrixRow = { feature: string; g: Cell; b: Cell; a: Cell; d: Cell; rto?: boolean };

/**
 * Platform guide — naya model (Dec 2026):
 *   Buyers: is website pe (account, search, projects, contact, favourites).
 *   Agents / agencies / developers: CMP Connect (alag platform) pe listings, projects, RTO properties, leads.
 *   Real Time Offer: sirf agency brokers offer dete hain (CMP Connect login se is website pe).
 * Saara text dictionary (dict.guide) se; sections data se bante hain, search sab steps + FAQs mein.
 */
export default function PlatformGuideClient() {
  const { dict, locale } = useDictionary();
  const guide = dict.guide;
  const onboardingUrl = useConnectOnboardingUrl();

  const [activeTab, setActiveTab] = useState<SectionKey>("gettingStarted");
  const [searchQuery, setSearchQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Section = tab: icon + button (andar ka link ya CMP Connect)
  const SECTIONS: { key: SectionKey; Icon: ComponentType<{ className?: string }>; href: string; external?: boolean; rto?: boolean }[] = [
    { key: "gettingStarted", Icon: UserCheck, href: `/${locale}/signup` },
    { key: "findProperty", Icon: Home, href: `/${locale}/listings` },
    { key: "newProjects", Icon: Building2, href: `/${locale}/projects` },
    { key: "realtime", Icon: Zap, href: `/${locale}/auctions`, rto: true },
    { key: "professionals", Icon: Briefcase, href: `/${locale}/pricing` },
  ];
  // Real Time Offers band → us ka tab, matrix rows aur FAQ bhi nahi
  const sections = SECTIONS.filter((s) => features.realTimeOffers || !s.rto);

  const isSearchActive = searchQuery.trim().length > 0;
  const q = searchQuery.trim().toLowerCase();
  const matches = (...texts: (string | undefined)[]) => texts.some((t) => t?.toLowerCase().includes(q));
  const stepsOf = (key: SectionKey): Step[] => {
    const steps = (guide[key]?.steps || []) as Step[];
    return isSearchActive ? steps.filter((s) => matches(s.title, s.desc, s.tip)) : steps;
  };
  const visibleSections = isSearchActive
    ? sections.filter((s) => stepsOf(s.key).length > 0)
    : sections.filter((s) => s.key === activeTab);

  const RTO_FAQ = /real time offer|العرض الفوري|العروض الفورية/i;
  const faqs = (guide.faqs?.list || []).filter(
    (f: { q: string; a: string }) =>
      (features.realTimeOffers || !(RTO_FAQ.test(f.q) || RTO_FAQ.test(f.a))) && (!isSearchActive || matches(f.q, f.a))
  );
  const matrixRows = ((guide.matrix?.rows || []) as MatrixRow[]).filter((r) => features.realTimeOffers || !r.rto);
  const cellLabel = (v: Cell) => (guide.matrix?.values as Record<Cell, string>)?.[v] || v;

  const btnCls =
    "inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1A3626] dark:bg-[#c9a14b] text-white dark:text-[#1A3626] font-bold text-xs hover:opacity-90 transition-opacity shrink-0 shadow-md";

  return (
    <main className="flex-1 flex flex-col min-h-screen bg-[#F4F5F7] dark:bg-[#091711] pb-20 transition-colors">
      {/* 1. HERO */}
      <section className="relative w-full overflow-hidden bg-gradient-to-b from-[#1A3626] via-[#102418] to-[#091711] text-white pt-24 sm:pt-32 pb-14 sm:pb-20 px-4 sm:px-6 lg:px-12 border-b border-[#1A3626]/50">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#5CD284]/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#c9a14b]/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#5CD284]/15 border border-[#5CD284]/30 text-[#5CD284] text-xs font-extrabold uppercase tracking-widest shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{guide.heroTag}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight" style={{ fontFamily: "var(--font-playfair), serif" }}>
            {guide.title}
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-gray-300 max-w-3xl mx-auto leading-relaxed font-light">{guide.subtitle}</p>

          {/* Search */}
          <div className="pt-4 max-w-xl mx-auto">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={guide.searchPlaceholder}
                aria-label={guide.searchPlaceholder}
                className="w-full ps-11 pe-10 py-3.5 rounded-2xl bg-white/10 dark:bg-black/40 backdrop-blur-md border border-white/20 dark:border-[#1A3626] text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#5CD284] transition-all shadow-lg"
              />
              <Search className="w-5 h-5 text-gray-400 absolute start-4 top-1/2 -translate-y-1/2" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear"
                  className="absolute end-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white text-xs bg-white/10 hover:bg-white/20 rounded-full w-5 h-5 flex items-center justify-center transition-colors cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>
            {isSearchActive && (
              <p className="text-xs text-[#5CD284] font-medium mt-2">
                {guide.filtering}: &quot;{searchQuery}&quot;
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 2. TABS */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 -mt-6 relative z-20">
        <div role="tablist" className="bg-white dark:bg-[#102418] p-2.5 sm:p-3 rounded-2xl sm:rounded-3xl shadow-xl border border-gray-200/80 dark:border-[#1A3626] overflow-x-auto global-green-scrollbar">
          <div className="flex gap-2 min-w-max">
            {sections.map(({ key, Icon }, i) => {
              const isActive = activeTab === key && !isSearchActive;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveTab(key);
                    if (isSearchActive) setSearchQuery("");
                  }}
                  className={`flex items-center gap-2.5 px-4 sm:px-5 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "bg-[#1A3626] text-white dark:bg-[#c9a14b] dark:text-[#1A3626] shadow-md"
                      : "bg-gray-50 dark:bg-[#142e1d] text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1A3626]"
                  }`}
                >
                  <span className={isActive ? "text-[#5CD284] dark:text-[#1A3626]" : "text-gray-400"}>
                    <Icon className="w-4 h-4" />
                  </span>
                  <span>{i + 1}. {(guide.tabs as Record<string, string>)[key]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. SECTIONS */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 pt-10 space-y-12">
        {isSearchActive && visibleSections.length === 0 && faqs.length === 0 && (
          <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-10">{guide.noResults}</p>
        )}

        {visibleSections.map(({ key, Icon, href }) => {
          const sec = guide[key] as { title: string; subtitle: string; button: string; note?: string; joinButton?: string };
          return (
            <div key={key} className="space-y-6">
              <div className="border-b border-gray-200 dark:border-[#1A3626] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
                    <Icon className="w-7 h-7 text-[#1A3626] dark:text-[#c9a14b] shrink-0" />
                    {sec.title}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 max-w-3xl">{sec.subtitle}</p>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <Link href={href} className={btnCls}>
                    <span>{sec.button}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </Link>
                  {key === "professionals" && sec.joinButton && (
                    <a href={onboardingUrl} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-[#1A3626] dark:border-[#c9a14b] text-[#1A3626] dark:text-[#c9a14b] font-bold text-xs hover:bg-[#1A3626]/5 transition-colors shrink-0">
                      <span>{sec.joinButton}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {sec.note && !isSearchActive && (
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#c9a14b]/10 border border-[#c9a14b]/30 text-sm text-gray-800 dark:text-gray-100">
                  <Info className="w-5 h-5 text-[#c9a14b] shrink-0 mt-0.5" />
                  <p>{sec.note}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {stepsOf(key).map((step, idx) => (
                  <div key={idx} className="bg-white dark:bg-[#102418] p-6 rounded-2xl border border-gray-200/80 dark:border-[#1A3626] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-black text-[#1A3626]/20 dark:text-[#c9a14b]/30 font-mono">{step.num}</span>
                        <span className="p-2 rounded-xl bg-[#1A3626]/5 dark:bg-[#c9a14b]/10 text-[#1A3626] dark:text-[#c9a14b]">
                          <Icon className="w-4 h-4" />
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-gray-900 dark:text-white">{step.title}</h3>
                      <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{step.desc}</p>
                    </div>
                    {step.tip && (
                      <div className="mt-4 pt-3 border-t border-gray-100 dark:border-[#1A3626] text-xs text-emerald-800 dark:text-[#5CD284] font-medium flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span>{step.tip}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {/* 4. WHO CAN DO WHAT (search mein nahi) */}
        {!isSearchActive && (
          <section className="bg-white dark:bg-[#102418] rounded-3xl p-6 sm:p-8 border border-gray-200/80 dark:border-[#1A3626] shadow-sm space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white">{guide.matrix?.title}</h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">{guide.matrix?.subtitle}</p>
            </div>
            <div className="overflow-x-auto global-green-scrollbar">
              <table className="w-full text-start text-xs sm:text-sm border-collapse min-w-[720px]">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-[#1A3626] bg-gray-50 dark:bg-[#142e1d] text-gray-900 dark:text-white">
                    <th className="py-3.5 px-4 font-bold text-start">{guide.matrix?.headers?.feature}</th>
                    <th className="py-3.5 px-4 font-bold text-center">{guide.matrix?.headers?.guest}</th>
                    <th className="py-3.5 px-4 font-bold text-center">{guide.matrix?.headers?.buyer}</th>
                    <th className="py-3.5 px-4 font-bold text-center">{guide.matrix?.headers?.broker}</th>
                    <th className="py-3.5 px-4 font-bold text-center">{guide.matrix?.headers?.developer}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-[#1A3626]/60">
                  {matrixRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-[#142e1d]/40 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-gray-900 dark:text-white">{row.feature}</td>
                      {([row.g, row.b, row.a, row.d] as Cell[]).map((v, i) => (
                        <td key={i} className="py-3.5 px-4 text-center">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold whitespace-nowrap ${
                              v === "yes"
                                ? "bg-emerald-500/10 text-emerald-700 dark:text-[#5CD284]"
                                : v === "connect"
                                  ? "bg-[#c9a14b]/15 text-[#8a6a22] dark:text-[#e8c977]"
                                  : "bg-rose-500/10 text-rose-500"
                            }`}
                          >
                            {v === "no" ? <XCircle className="w-3.5 h-3.5" /> : v === "connect" ? <ExternalLink className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                            <span>{cellLabel(v)}</span>
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* 5. FAQS */}
        {faqs.length > 0 && (
          <section className="pt-8 border-t border-gray-200 dark:border-[#1A3626] space-y-6">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white" style={{ fontFamily: "var(--font-playfair), serif" }}>
                {guide.faqs?.title}
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{guide.faqs?.subtitle}</p>
            </div>

            <div className="max-w-4xl mx-auto space-y-3">
              {faqs.map((faq: { q: string; a: string }, idx: number) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx} className="bg-white dark:bg-[#102418] rounded-2xl border border-gray-200/80 dark:border-[#1A3626] overflow-hidden shadow-sm transition-all">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full p-5 text-start flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-gray-900 dark:text-white cursor-pointer hover:bg-gray-50/50 dark:hover:bg-[#142e1d]/50 transition-colors"
                    >
                      <span className="flex items-center gap-3">
                        <HelpCircle className="w-5 h-5 text-[#1A3626] dark:text-[#c9a14b] shrink-0" />
                        <span>{faq.q}</span>
                      </span>
                      {isOpen ? <ChevronUp className="w-5 h-5 text-[#5CD284] shrink-0" /> : <ChevronDown className="w-5 h-5 text-gray-400 shrink-0" />}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed border-t border-gray-100 dark:border-[#1A3626]/50">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 6. CTA */}
        <section className="rounded-3xl bg-gradient-to-r from-[#1A3626] via-[#142e1d] to-[#0A1C12] p-8 sm:p-12 text-white text-center sm:text-start flex flex-col sm:flex-row items-center justify-between gap-8 shadow-2xl border border-white/10 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-48 h-48 bg-[#5CD284]/15 rounded-full blur-3xl pointer-events-none" />
          <div className="space-y-2 max-w-xl relative z-10">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white" style={{ fontFamily: "var(--font-playfair), serif" }}>
              {guide.cta?.title}
            </h3>
            <p className="text-xs sm:text-sm text-gray-300">{guide.cta?.subtitle}</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 relative z-10 shrink-0 w-full sm:w-auto">
            <Link
              href={`/${locale}/listings`}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#5CD284] hover:bg-[#4ab872] text-[#0A1C12] font-extrabold text-xs sm:text-sm transition-all shadow-md text-center"
            >
              {guide.cta?.buyerButton}
            </Link>
            <Link
              href={`/${locale}/pricing`}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-extrabold text-xs sm:text-sm transition-all text-center"
            >
              {guide.cta?.proButton}
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
