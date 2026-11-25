import type { Metadata } from "next";
import PricingClient from "@/components/pricing/PricingClient";
import { PUBLIC_API_PREFIX } from "@/lib/api";
import type { PublicPackages } from "@/services/connectPublicService";

// Listing credit packages — CMP Connect GET /packages (server pe; backend khud 5 min cache karta hai)
const rawUrl = (process.env.NEXT_PUBLIC_API_URL || "https://testapi.cmpdubai.com").trim().replace(/\/+$/, "").replace(/\/auth$/i, "");
const API_URL = rawUrl.endsWith("/api") ? rawUrl : `${rawUrl}/api`;

async function getPackages(): Promise<PublicPackages | null> {
  try {
    const res = await fetch(`${API_URL}${PUBLIC_API_PREFIX}/packages`, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const json = await res.json();
    if (!Array.isArray(json?.monthly)) return null;
    return { monthly: json.monthly, yearly: json.yearly || [], rates: json.rates, terms: json.terms || [] };
  } catch (err) {
    console.error("Error fetching packages on server:", err);
    return null;
  }
}

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await props.params;
  const isAr = locale === "ar";
  const title = isAr ? "باقات رصيد الإعلانات والأسعار | كاش ماي بروبرتي" : "Listing Credit Packages & Pricing | Cash My Property";
  const description = isAr
    ? "باقات رصيد إعلانات بسيطة لشركات الوساطة والمطوّرين في الإمارات. فوترة شهرية، بدون عقد — يمكنك الإلغاء في أي وقت."
    : "Simple listing credit packages for UAE brokerages and developers. Billed monthly, no contract — cancel anytime.";
  return {
    title,
    description,
    alternates: { languages: { en: "/en/pricing", ar: "/ar/pricing" } },
    openGraph: { title, description, type: "website", locale: isAr ? "ar_AE" : "en_US" },
  };
}

export default async function PricingPage() {
  const packages = await getPackages();
  return <PricingClient packages={packages} />;
}
