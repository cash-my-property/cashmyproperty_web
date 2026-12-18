"use client";

import { useSyncExternalStore } from "react";

// CMP Connect (agents / agencies / developers ka alag platform) — signup / onboarding. Hardcoded (env nahi).
export const CONNECT_ONBOARDING_URLS = {
  production: "https://connect.cmpdubai.com/onboarding",
  staging: "https://staging-connect.cmpdubai.com/onboarding",
} as const;

// Sirf asli website ke domains production Connect pe; baqi sab (staging, localhost, preview) staging Connect pe
const PRODUCTION_HOSTS = ["cmpdubai.com", "www.cmpdubai.com", "cashmyproperty.ae", "www.cashmyproperty.ae"];

export function connectOnboardingUrlFor(hostname: string): string {
  return PRODUCTION_HOSTS.includes(hostname.toLowerCase()) ? CONNECT_ONBOARDING_URLS.production : CONNECT_ONBOARDING_URLS.staging;
}

const noopSubscribe = () => () => {};

/**
 * Browser ke domain se sahi onboarding URL. Server render (aur hydration) pe production URL,
 * phir client pe domain dekh kar — useSyncExternalStore ki wajah se hydration mismatch nahi hota.
 */
export function useConnectOnboardingUrl(): string {
  return useSyncExternalStore(
    noopSubscribe,
    () => connectOnboardingUrlFor(window.location.hostname),
    () => CONNECT_ONBOARDING_URLS.production
  );
}
