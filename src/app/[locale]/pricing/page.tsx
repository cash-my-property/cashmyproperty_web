import type { Metadata } from "next";
import PricingClient from "@/components/pricing/PricingClient";

// Listing credit packages (brokerages & developers)
export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await props.params;
  const isAr = locale === "ar";
  const title = isAr ? "باقات رصيد الإعلانات والأسعار | كاش ماي بروبرتي" : "Listing Credit Packages & Pricing | Cash My Property";
  const description = isAr
    ? "باقات رصيد إعلانات بسيطة لشركات الوساطة والمطوّرين في الإمارات. 1 درهم لكل رصيد، فوترة شهرية، بدون عقد — يمكنك الإلغاء في أي وقت."
    : "Simple listing credit packages for UAE brokerages and developers. AED 1 per credit, billed monthly, no contract — cancel anytime.";
  return {
    title,
    description,
    alternates: { languages: { en: "/en/pricing", ar: "/ar/pricing" } },
    openGraph: { title, description, type: "website", locale: isAr ? "ar_AE" : "en_US" },
  };
}

export default function PricingPage() {
  return <PricingClient />;
}
