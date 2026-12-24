"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

export type Language = "bn" | "en";

export type Summary = {
  raised: string;
  goal: string;
  donations: number;
  acceptingPayments: boolean;
  asOf: string;
};

export type Receipt = {
  reference: string;
  merchantTransactionId: string;
  epsTransactionId: string | null;
  amount: string;
  status: string;
  paidAt: string | null;
  checkoutUrl: string | null;
  preparing: boolean;
  canStartNew: boolean;
  canRetry: boolean;
};

export type DonorDetailsRecord = {
  status: "saved" | "skipped";
  name?: string;
  email?: string;
  phone?: string;
  note?: string;
};

export const PREEXISTING_OFFSET = 550000;
export const MILESTONE_GOAL = 1200000;

export const HAS_CUSTOM_API = Boolean(
  (process.env.NEXT_PUBLIC_API_URL || "").trim()
);

export const API =
  (process.env.NEXT_PUBLIC_API_URL || "https://api.jorabd.com").replace(
    /\/$/,
    ""
  ) + "/api/donations/waki";

const isLocalDefaultApi = () => {
  if (HAS_CUSTOM_API || typeof window === "undefined") return false;
  const host = window.location.hostname;
  return (
    ["127.0.0.1", "localhost", "::1", "[::1]"].includes(host) ||
    host.endsWith(".local") ||
    /^192\.168\.\d+\.\d+$/.test(host) ||
    /^10\.\d+\.\d+\.\d+$/.test(host) ||
    /^172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+$/.test(host)
  );
};

// Optional endpoint for persisting post-payment donor details on the backend.
export const DONOR_DETAILS_URL = (
  process.env.NEXT_PUBLIC_DONOR_DETAILS_URL || ""
).trim();

export const DOCUMENTS =
  "https://drive.google.com/drive/folders/1KlGVYL0eZVSCg0vun34mNWl1Fnmd2_PR?usp=drive_link";

// Share the public campaign, including when viewing a protected deployment URL.
export const PUBLIC_SITE_ORIGIN = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || "https://stand-with-waki.vercel.app"
).origin;

export const UUID =
  /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;

export const pendingKey = "waki:pending-donation";
export const detailsKey = (reference: string) =>
  `waki:donor-details:${reference}`;

// Neutral checkout metadata passed to EPS when donor details are deferred until after payment.
export const CHECKOUT_PLACEHOLDERS = {
  customerName: "Well-wisher",
  customerEmail: "noreply@standwithwaki.vercel.app",
  customerPhone: "+8801700000000",
};

export const normalizeDigits = (value: string) =>
  value.replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit)));

export const formatMoney = (value: string | number, lang: Language) =>
  `৳${new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en-BD", {
    minimumFractionDigits: Number(value) % 1 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(Number(value))}`;

export const computeTotalRaised = (summary: Summary | null) => {
  const serverRaised = summary ? Number(summary.raised) : 0;
  return (
    PREEXISTING_OFFSET +
    (Number.isFinite(serverRaised) && serverRaised >= 0 ? serverRaised : 0)
  );
};

export class CampaignRequestError extends Error {
  constructor(public status: number) {
    super("Campaign request could not be completed");
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const abort = new AbortController();
  const timeout = setTimeout(
    () => abort.abort(),
    init.method === "POST" ? 45000 : 12000
  );
  try {
    const res = await fetch(`${API}${path}`, {
      ...init,
      cache: "no-store",
      signal: abort.signal,
    });
    const payload = await res.json();
    if (!res.ok || payload.success !== true)
      throw new CampaignRequestError(res.status);
    return payload.data as T;
  } finally {
    clearTimeout(timeout);
  }
}

export function useLanguage(): [Language, (lang: Language) => void] {
  const [lang, setLang] = useState<Language>("bn");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("waki:language");
      if (saved === "en" || saved === "bn") setLang(saved);
    } catch {
      /* Storage is optional. */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "bn" ? "bn-BD" : "en-US";
    try {
      localStorage.setItem("waki:language", lang);
    } catch {
      /* Storage is optional. */
    }
  }, [lang]);

  return [lang, setLang];
}

export function useCampaignSummary() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [summaryError, setSummaryError] = useState(false);
  const [isLocalPreview, setIsLocalPreview] = useState(false);
  const live = useRef(true);

  const requestId = useRef(0);
  const refreshSummary = useCallback(async () => {
    const id = ++requestId.current;
    try {
      const result = await api<Summary>("/summary");
      if (live.current && id === requestId.current) {
        setSummary(result);
        setSummaryError(false);
      }
    } catch {
      if (live.current && id === requestId.current) setSummaryError(true);
    }
  }, []);

  useEffect(() => {
    live.current = true;
    // Live API rejects local origins via CORS; skip auto-polling locally unless NEXT_PUBLIC_API_URL is set.
    if (isLocalDefaultApi()) {
      setIsLocalPreview(true);
      setSummaryError(false);
      return () => {
        live.current = false;
      };
    }
    void refreshSummary();
    const onVisible = () => {
      if (document.visibilityState === "visible") void refreshSummary();
    };
    const onRestore = (event: PageTransitionEvent) => {
      if (event.persisted) onVisible();
    };
    const timer = setInterval(onVisible, 30000);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onRestore);
    return () => {
      live.current = false;
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", onRestore);
      clearInterval(timer);
    };
  }, [refreshSummary]);

  return { summary, summaryError, isLocalPreview, refreshSummary };
}

export function Icon({
  name,
  className = "",
}: {
  name:
    | "heart"
    | "arrow"
    | "lock"
    | "file"
    | "phone"
    | "mail"
    | "chevron"
    | "share"
    | "check";
  className?: string;
}) {
  const paths = {
    heart:
      "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z",
    arrow: "M5 12h14m-6-6 6 6-6 6",
    lock: "M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5z",
    file: "M14 2H5v20h14V7l-5-5Zm0 0v6h5M8 12h8m-8 4h6",
    phone: "M5 3h4l2 5-3 2a15 15 0 0 0 6 6l2-3 5 2v4c-9 3-21-9-16-16Z",
    mail: "M4 6h16v12H4z M4 7l8 5 8-5",
    chevron: "m6 9 6 6 6-6",
    share: "M12 16V3m-5 5 5-5 5 5M5 13v7h14v-7",
    check: "m5 12 4 4L19 6",
  };
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function SiteHeader({
  lang,
  setLang,
  storyHref = "#story",
  contactHref = "#contact",
}: {
  lang: Language;
  setLang: (lang: Language) => void;
  storyHref?: string;
  contactHref?: string;
}) {
  return (
    <header className="header wrap">
      <Link href="/" className="brand">
        <span className="brand-icon">
          <Icon name="heart" />
        </span>
        <span>
          Stand with Waki
          <small>
            {lang === "bn"
              ? "একজন মায়ের চিকিৎসায় সহায়তা"
              : "A mother’s treatment fund"}
          </small>
        </span>
      </Link>
      <nav aria-label={lang === "bn" ? "প্রধান নেভিগেশন" : "Main navigation"}>
        <Link href={storyHref}>{lang === "bn" ? "গল্প" : "Story"}</Link>
        <a href={DOCUMENTS} target="_blank" rel="noopener noreferrer">
          {lang === "bn" ? "মেডিকেল নথি" : "Medical documents"}
        </a>
        <Link href={contactHref}>
          {lang === "bn" ? "যোগাযোগ" : "Contact"}
        </Link>
      </nav>
      <div className="language" aria-label="Language">
        <button
          type="button"
          lang="bn"
          aria-pressed={lang === "bn"}
          onClick={() => setLang("bn")}
        >
          বাংলা
        </button>
        <button
          type="button"
          lang="en"
          aria-pressed={lang === "en"}
          onClick={() => setLang("en")}
        >
          EN
        </button>
      </div>
    </header>
  );
}
