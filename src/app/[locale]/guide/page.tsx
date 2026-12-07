import type { Metadata } from "next";
import PlatformGuideClient from "@/components/guide/PlatformGuideClient";

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await props.params;
  const isAr = locale === "ar";
  const title = isAr ? "دليل استخدام كاش ماي بروبرتي" : "How to Use Cash My Property - Platform Guide";
  const description = isAr
    ? "دليل خطوة بخطوة: البحث عن عقار، المشاريع الجديدة، العروض الفورية للوسطاء، وانضمام الوسطاء والمطوّرين عبر CMP Connect."
    : "Step-by-step guide to finding a property, new projects, Real Time Offers for brokers, and how agents, agencies and developers join CMP Connect.";
  return {
    title,
    description,
    alternates: { languages: { en: "/en/guide", ar: "/ar/guide" } },
    openGraph: { title, description, type: "website", locale: isAr ? "ar_AE" : "en_US" },
  };
}

export default function GuidePage() {
  return <PlatformGuideClient />;
}
