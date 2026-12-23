"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import FundraisingProgress from "./FundraisingProgress";

type Language = "bn" | "en";
type Summary = {
  raised: string;
  goal: string;
  donations: number;
  acceptingPayments: boolean;
  asOf: string;
};
type Receipt = {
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
const API =
  (process.env.NEXT_PUBLIC_API_URL || "https://api.jorabd.com").replace(
    /\/$/,
    ""
  ) + "/api/donations/waki";
const DOCUMENTS =
  "https://drive.google.com/drive/folders/1KlGVYL0eZVSCg0vun34mNWl1Fnmd2_PR?usp=drive_link";
// Share the public campaign, including when viewing a protected deployment URL.
const PUBLIC_SITE_ORIGIN = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || "https://stand-with-waki.vercel.app"
).origin;
const UUID =
  /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;
const pendingKey = "waki:pending-donation";
const text = {
  bn: {
    brand: "Stand with Waki",
    brandSub: "একজন মায়ের চিকিৎসায় সহায়তা",
    storyNav: "মায়ের গল্প",
    documents: "Medical documents",
    donateNav: "সহযোগিতা করুন",
    eyebrow: "একজন মায়ের জন্য, একসাথে",
    headline: (
      <>
        আপনার একটু সহযোগিতা,
        <br />
        <em>অনেকটা আশা।</em>
      </>
    ),
    intro:
      "আমাদের বন্ধু Waki As Sami-এর মা Stage IIIB স্তনক্যানসারের সঙ্গে লড়ছেন। ভারতে তাঁর অস্ত্রোপচার ও পরবর্তী চিকিৎসার জন্য পাশে দাঁড়ান।",
    deadline: "Appeal deadline",
    date: "৭ জানুয়ারি ২০২৭",
    small: "ছোট কোনো অনুদান নেই। প্রতিটি সহযোগিতাই মূল্যবান।",
    care: "একজন মায়ের মুখে\nআবার হাসি ফোটার আশায়।",
    careSub: "বন্ধুত্ব থেকে একটি উদ্যোগ",
    fundTitle: "চিকিৎসায় সহযোগিতা করুন",
    fundSub: "এই পেজের লক্ষ্য ৳৫ লাখ",
    raised: "Raised on this page",
    goal: "Goal",
    contributions: "টি নিশ্চিত অনুদান",
    verified: "শুধু নিশ্চিত হওয়া অনুদান গণনা হয়",
    choose: "Donation amount",
    custom: "Other amount",
    name: "Name",
    email: "Email",
    phone: "Phone",
    namePlaceholder: "Your full name",
    emailPlaceholder: "you@example.com",
    phonePlaceholder: "+880 1XXX-XXXXXX",
    pay: "নিরাপদে Donate করুন",
    preparing: "পেমেন্ট পেজ প্রস্তুত হচ্ছে…",
    paymentMethods: "পেমেন্ট পেজে আপনার পছন্দের মাধ্যম বেছে নিন।",
    privacy:
      "নিরাপদ পেমেন্টের জন্য আপনার Name, Email ও Phone পেমেন্ট সেবাদাতার সঙ্গে শেয়ার করা হবে। দাতার ব্যক্তিগত তথ্য এই পেজে প্রকাশ করা হয় না।",
    merchant:
      "পেমেন্ট পেজে টাকা সংগ্রহকারী প্রতিষ্ঠানের নিবন্ধিত নাম দেখা যেতে পারে। অনুদান ও হিসাবের বিষয়ে Waki-এর সঙ্গে যোগাযোগ করুন।",
    unavailable:
      "এই মুহূর্তে Checkout চালু নেই। কিছুক্ষণ পর চেষ্টা করুন অথবা Waki-এর সঙ্গে যোগাযোগ করুন।",
    totalsUnavailable: "অনুদানের সর্বশেষ হিসাব এখন লোড করা যাচ্ছে না।",
    retry: "আবার চেষ্টা করুন",
    aboutKicker: "এই উদ্যোগের পেছনের গল্প",
    aboutTitle: "আমাদের বন্ধুর পাশে,\nতাঁর মায়ের জন্য।",
    about1:
      "Waki As Sami, University of Dhaka-এর CSE বিভাগের 2020–21 সেশনের শিক্ষার্থী। তাঁর মা Stage IIIB স্তনক্যানসারের চিকিৎসা নিচ্ছেন।",
    about2:
      "পরিবারের আবেদন অনুযায়ী, চিকিৎসায় ইতোমধ্যে প্রায় ৳৬.৫–৭ লাখ ব্যয় হয়েছে। ভারতে অস্ত্রোপচার ও পরবর্তী চিকিৎসার জন্য আরও প্রায় ৳২০–২৫ লাখ প্রয়োজন।",
    about3:
      "এই পেজের মাধ্যমে আমরা নতুন করে ৳৫ লাখ সংগ্রহ করতে চাই। এখানে দেওয়া প্রতিটি অনুদান সেই লক্ষ্যের অংশ হবে।",
    earlierLabel: "Earlier fundraising",
    earlier: "৳৩,৫৭,৯৮১.৯১",
    earlierNote:
      "পরিবারের দেওয়া তথ্য। এই পেজের সংগৃহীত অর্থের সঙ্গে যোগ করা হয়নি।",
    docsTitle: "জেনে, বুঝে পাশে দাঁড়ান।",
    docsText:
      "পরিবারের দেওয়া মেডিকেল রিপোর্ট ও হাসপাতালের খরচের প্রাক্কলন দেখতে পারেন।",
    openDocs: "Google Drive-এ নথি দেখুন",
    contact: "Contact",
    contactSub: "অনুদান, চিকিৎসা বা তহবিলের হিসাব সম্পর্কে জানতে",
    waki: "Waki As Sami",
    call: "Waki-কে কল করুন",
    faqTitle: "কিছু প্রশ্ন, পরিষ্কার উত্তর।",
    faq1: "এই পেজের হিসাব কীভাবে আপডেট হয়?",
    answer1:
      "পেমেন্ট সেবাদাতার সঙ্গে যাচাই করে অনুদান নিশ্চিত হওয়ার পরই পরিমাণ ও সংখ্যা যোগ হয়। অসম্পূর্ণ বা ব্যর্থ পেমেন্ট গণনা হয় না। আগের সংগ্রহের অর্থ আলাদা দেখানো হয়েছে।",
    faq2: "অ্যাকাউন্ট থেকে টাকা কেটেছে, কিন্তু নিশ্চিত দেখাচ্ছে না?",
    answer2:
      "একই অনুদানের জন্য আবার পেমেন্ট করবেন না। পেমেন্ট রেফারেন্সটি রেখে কিছুক্ষণ পর স্ট্যাটাস দেখুন। প্রয়োজনে সেই রেফারেন্স দিয়ে Waki-এর সঙ্গে যোগাযোগ করুন।",
    faq3: "আমার নাম বা মোবাইল নম্বর কি সবাই দেখতে পাবে?",
    answer3:
      "না। এখানে দাতাদের নাম, মোবাইল নম্বর বা ইমেইল প্রকাশ করা হয় না। নিরাপদ পেমেন্টের জন্য এগুলো পেমেন্ট সেবাদাতার সঙ্গে শেয়ার করা হয়। প্রচারের জন্য কোনো বিজ্ঞাপনী ট্র্যাকার ব্যবহার করা হচ্ছে না।",
    faq4: "আরও তথ্য বা অনুদান-সংক্রান্ত সহায়তা কোথায় পাব?",
    answer4:
      "Waki-এর সঙ্গে সরাসরি কথা বলুন। পেমেন্টের সমস্যা বা ফেরতের অনুরোধ থাকলে আপনার WAKI রেফারেন্সটি দিন। পেমেন্ট গেটওয়ের প্রযোজ্য চার্জ থাকতে পারে।",
    shareTitle: "একটি শেয়ারও পাশে দাঁড়ানো।",
    shareText:
      "এই মুহূর্তে অনুদান দিতে না পারলেও, আবেদনটি পরিচিতদের কাছে পৌঁছে দিতে পারেন।",
    share: "আবেদনটি শেয়ার করুন",
    copied: "লিংক কপি হয়েছে",
    footer: "Waki-এর মায়ের চিকিৎসার জন্য একটি ব্যক্তিগত তহবিল সংগ্রহের উদ্যোগ।",
    source: "তথ্যসূত্র: পরিবারের আবেদন ও তাঁদের দেওয়া চিকিৎসার নথি।",
    receiptPending: "Donation status",
    receiptPaid: "পাশে থাকার জন্য ধন্যবাদ।",
    receiptPaidSub:
      "আপনার অনুদান নিশ্চিত হয়েছে। এটি এই পেজের সংগৃহীত অর্থে যোগ হয়েছে।",
    receiptWaiting:
      "পেমেন্ট নিশ্চিত হওয়ার অপেক্ষায়। টাকা কেটে থাকলে আবার পেমেন্ট করবেন না।",
    receiptFailed:
      "এই পেমেন্টটি সম্পন্ন হয়নি। কোনো টাকা কেটে থাকলে নতুন পেমেন্টের আগে Waki-এর সঙ্গে যোগাযোগ করুন।",
    reference: "Payment reference",
    copyReference: "Reference কপি করুন",
    check: "Status আবার দেখুন",
    resume: "পেমেন্ট পেজে ফিরে যান",
    another: "নতুন অনুদান শুরু করুন",
    back: "আবেদনে ফিরে যান",
    checking: "পেমেন্টের তথ্য দেখা হচ্ছে…",
    noReceipt:
      "এই রেফারেন্সের তথ্য পাওয়া যাচ্ছে না। আবার চেক করুন অথবা Waki-এর সঙ্গে যোগাযোগ করুন।",
    amountError:
      "৳১০ থেকে ৳৫,০০,০০০-এর মধ্যে একটি পরিমাণ লিখুন (সর্বোচ্চ দুই ঘর দশমিক)।",
    contactError: "আপনার Name, সঠিক Email এবং ৮–১৫ সংখ্যার Phone number দিন।",
    networkError:
      "সংযোগে সমস্যা হয়েছে। আপনার রেফারেন্সটি রেখে স্ট্যাটাস চেক করুন।",
  },
  en: {
    brand: "Stand with Waki",
    brandSub: "A mother’s treatment fund",
    storyNav: "Her story",
    documents: "Medical documents",
    donateNav: "Contribute",
    eyebrow: "FOR A MOTHER. TOGETHER.",
    headline: (
      <>
        A little support.
        <br />
        <em>A lot of hope.</em>
      </>
    ),
    intro:
      "Our friend Waki As Sami’s mother is battling Stage IIIB breast cancer. Stand beside his family as they prepare for surgery and further treatment in India.",
    deadline: "Family’s appeal deadline",
    date: "7 January 2027",
    small: "No contribution is too small. Every bit of support matters.",
    care: "For the hope of seeing\na mother smile again.",
    careSub: "An initiative born from friendship",
    fundTitle: "Make a little room for hope.",
    fundSub: "Our goal on this page: ৳5 lakh",
    raised: "Raised on this page",
    goal: "Goal",
    contributions: "confirmed contributions",
    verified: "Only confirmed donations count",
    choose: "Choose an amount",
    custom: "Other amount",
    name: "Your name",
    email: "Email address",
    phone: "Mobile number",
    namePlaceholder: "Your full name",
    emailPlaceholder: "you@example.com",
    phonePlaceholder: "+880 1XXX-XXXXXX",
    pay: "Donate securely",
    preparing: "Preparing your payment…",
    paymentMethods: "Choose your preferred method on the secure payment page.",
    privacy:
      "Your name, email and phone are shared with the payment provider to process your donation. Donor contact details are never published here.",
    merchant:
      "The payment page may display the registered collecting merchant’s name. Contact Waki for donation and fund-accounting questions.",
    unavailable:
      "Checkout is temporarily unavailable. Please try again shortly or contact Waki.",
    totalsUnavailable: "The latest fundraising total could not be loaded.",
    retry: "Try again",
    aboutKicker: "THE STORY BEHIND THIS APPEAL",
    aboutTitle: "Beside our friend.\nFor his mother.",
    about1:
      "Waki As Sami is a student of Computer Science & Engineering at the University of Dhaka, session 2020–21. His mother is receiving treatment for Stage IIIB breast cancer.",
    about2:
      "According to the family’s appeal, they have already spent around ৳6.5–7 lakh. Surgery and further treatment in India require an estimated additional ৳20–25 lakh.",
    about3:
      "Through this page, we aim to raise a new ৳5 lakh toward that need. Every contribution here becomes part of this goal.",
    earlierLabel: "Earlier fundraising",
    earlier: "৳357,981.91",
    earlierNote:
      "Reported by the family. Shown separately; not added to this page’s total.",
    docsTitle: "Give with a clearer picture.",
    docsText:
      "Read the medical reports and hospital cost estimates provided by the family.",
    openDocs: "View documents on Google Drive",
    contact: "A person you can speak to",
    contactSub: "For treatment details, donation questions and fund updates",
    waki: "Waki As Sami",
    call: "Call Waki",
    faqTitle: "A few questions. Clear answers.",
    faq1: "How does this page’s total update?",
    answer1:
      "A contribution is counted only after the server verifies it with the payment provider. Incomplete or failed checkouts are excluded. Earlier fundraising is shown separately.",
    faq2: "I was debited but my payment is still pending. What now?",
    answer2:
      "Please do not pay again for the same donation. Save your payment reference and check its status after a short wait. Contact Waki with the reference if you need help.",
    faq3: "Will my name or mobile number be public?",
    answer3:
      "No. Donor names, phone numbers and email addresses are not published. They are shared with the payment provider to process your donation. This site does not use advertising trackers.",
    faq4: "Where can I ask for more information or payment help?",
    answer4:
      "Speak with Waki directly. Include your WAKI reference for payment issues or refund requests. Applicable payment-provider charges may apply.",
    shareTitle: "Sharing is a way to stand beside them.",
    shareText:
      "If you cannot contribute today, help this appeal reach someone who can.",
    share: "Share this appeal",
    copied: "Link copied",
    footer: "A personal fundraiser supporting treatment for Waki’s mother.",
    source: "Source: the family’s appeal and supporting medical documents.",
    receiptPending: "Your contribution status",
    receiptPaid: "Thank you for standing beside them.",
    receiptPaidSub:
      "Your contribution is confirmed. It is included in this page’s fundraising total.",
    receiptWaiting:
      "Waiting for payment confirmation. If you have been debited, please do not pay again.",
    receiptFailed:
      "This payment was not completed. If you were debited, contact Waki before starting another payment.",
    reference: "Your payment reference",
    copyReference: "Copy reference",
    check: "Check status again",
    resume: "Continue to payment",
    another: "Start a new contribution",
    back: "Back to the appeal",
    checking: "Checking your payment…",
    noReceipt:
      "We could not retrieve this reference yet. Check again or contact Waki.",
    amountError:
      "Enter an amount from ৳10 to ৳500,000 with up to two decimal places.",
    contactError:
      "Enter your name, a valid email and a phone number with 8–15 digits.",
    networkError:
      "The connection was interrupted. Keep your reference and check the payment status.",
  },
};

function Icon({
  name,
  className = "",
}: {
  name: "heart" | "arrow" | "lock" | "file" | "phone" | "share" | "check";
  className?: string;
}) {
  const paths = {
    heart:
      "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z",
    arrow: "M5 12h14m-6-6 6 6-6 6",
    lock: "M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5z",
    file: "M14 2H5v20h14V7l-5-5Zm0 0v6h5M8 12h8m-8 4h6",
    phone: "M5 3h4l2 5-3 2a15 15 0 0 0 6 6l2-3 5 2v4c-9 3-21-9-16-16Z",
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

class CampaignRequestError extends Error {
  constructor(public status: number) {
    super("Campaign request could not be completed");
  }
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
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

export default function Fundraiser() {
  const [lang, setLang] = useState<Language>("bn");
  const t = text[lang];
  const [summary, setSummary] = useState<Summary | null>(null);
  const [summaryError, setSummaryError] = useState(false);
  const [amount, setAmount] = useState("1000");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [activeReference, setActiveReference] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [receiptMissing, setReceiptMissing] = useState(false);
  const currentReceiptReference = useRef<string | null>(null);
  const selectReference = useCallback((value: string | null) => {
    currentReceiptReference.current = value;
    setActiveReference(value);
  }, []);
  const [checking, setChecking] = useState(false);
  const [receiptError, setReceiptError] = useState(false);
  const [copied, setCopied] = useState(false);
  const attemptReference = useRef<string | null>(null);
  const live = useRef(true);
  const receiptCheckInFlight = useRef(false);
  const money = (value: string | number) =>
    `৳${new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en-BD", {
      minimumFractionDigits: Number(value) % 1 ? 2 : 0,
      maximumFractionDigits: 2,
    }).format(Number(value))}`;
  const refreshSummary = useCallback(async () => {
    try {
      const result = await api<Summary>("/summary");
      if (live.current) {
        setSummary(result);
        setSummaryError(false);
      }
    } catch {
      if (live.current) setSummaryError(true);
    }
  }, []);
  useEffect(() => {
    live.current = true;
    try {
      const saved = localStorage.getItem("waki:language");
      if (saved === "en" || saved === "bn") setLang(saved);
    } catch {
      /* Storage is optional. */
    }
    const query = new URLSearchParams(window.location.search).get("payment");
    try {
      const saved = query || localStorage.getItem(pendingKey);
      if (saved && UUID.test(saved)) selectReference(saved);
    } catch {
      if (query && UUID.test(query)) selectReference(query);
    }
    void refreshSummary();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void refreshSummary();
    }, 30000);
    return () => {
      live.current = false;
      clearInterval(timer);
    };
  }, [refreshSummary, selectReference]);
  useEffect(() => {
    document.documentElement.lang = lang === "bn" ? "bn-BD" : "en-US";
    try {
      localStorage.setItem("waki:language", lang);
    } catch {
      /* Storage is optional. */
    }
  }, [lang]);
  useEffect(() => {
    if (activeReference)
      document.getElementById("donate")?.scrollIntoView({ block: "start" });
  }, [activeReference]);
  const checkReceipt = useCallback(async () => {
    if (!activeReference || receiptCheckInFlight.current) return;
    receiptCheckInFlight.current = true;
    setChecking(true);
    try {
      const result = await api<Receipt>(
        `/payments/${encodeURIComponent(activeReference)}`
      );
      if (!live.current || currentReceiptReference.current !== activeReference)
        return;
      setReceipt(result);
      setReceiptError(false);
      setReceiptMissing(false);
      if (result.status === "PAID") {
        try {
          localStorage.removeItem(pendingKey);
        } catch {
          /* Storage is optional. */
        }
        void refreshSummary();
      }
    } catch (error) {
      if (live.current && currentReceiptReference.current === activeReference) {
        setReceiptError(true);
        setReceiptMissing(
          error instanceof CampaignRequestError && error.status === 404
        );
      }
    } finally {
      receiptCheckInFlight.current = false;
      if (live.current && currentReceiptReference.current === activeReference)
        setChecking(false);
    }
  }, [activeReference, refreshSummary]);
  useEffect(() => {
    if (!activeReference || receipt?.status === "PAID") return;
    void checkReceipt();
    let ticks = 0;
    const timer = setInterval(() => {
      if (++ticks >= 30) clearInterval(timer);
      else if (document.visibilityState === "visible") void checkReceipt();
    }, 4000);
    return () => clearInterval(timer);
  }, [activeReference, checkReceipt, receipt?.status]);
  const checkout = (url: string) => {
    try {
      const parsed = new URL(url);
      if (
        parsed.protocol !== "https:" ||
        parsed.hostname !== "pg.eps.com.bd" ||
        parsed.port ||
        parsed.username ||
        parsed.password
      )
        throw new Error();
      window.location.assign(parsed.href);
    } catch {
      setError(t.networkError);
    }
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const normalized = amount.replace(/[০-৯]/g, (digit) =>
      String("০১২৩৪৫৬৭৮৯".indexOf(digit))
    );
    if (
      !/^\d+(?:\.\d{1,2})?$/.test(normalized) ||
      Number(normalized) < 10 ||
      Number(normalized) > 500000
    ) {
      setError(t.amountError);
      return;
    }
    const form = new FormData(event.currentTarget);
    const customerName = String(form.get("name") || "").trim();
    const customerEmail = String(form.get("email") || "").trim();
    const customerPhone = String(form.get("phone") || "")
      .trim()
      .replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit)));
    const phoneDigits = customerPhone.replace(/\D/g, "");
    if (
      customerName.length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail) ||
      !/^\+?\d[\d ()-]+$/.test(customerPhone) ||
      phoneDigits.length < 8 ||
      phoneDigits.length > 15
    ) {
      setError(t.contactError);
      return;
    }
    const reference = attemptReference.current || crypto.randomUUID();
    attemptReference.current = reference;
    setBusy(true);
    setError("");
    try {
      const result = await api<Receipt>("/checkouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference,
          amount: Number(normalized).toFixed(2),
          customerName,
          customerEmail,
          customerPhone,
        }),
      });
      try {
        localStorage.setItem(pendingKey, reference);
      } catch {
        /* Receipt still works without storage. */
      }
      setReceipt(result);
      selectReference(reference);
      if (result.status === "PAID") {
        try {
          localStorage.removeItem(pendingKey);
        } catch {
          /* Optional. */
        }
        void refreshSummary();
      }
      if (result.checkoutUrl) checkout(result.checkoutUrl);
    } catch {
      setError(t.networkError);
      selectReference(reference);
      try {
        localStorage.setItem(pendingKey, reference);
      } catch {
        /* Optional. */
      }
    } finally {
      if (live.current) setBusy(false);
    }
  };
  const newDonation = () => {
    selectReference(null);
    setReceipt(null);
    setReceiptError(false);
    setReceiptMissing(false);
    setError("");
    attemptReference.current = null;
    try {
      localStorage.removeItem(pendingKey);
    } catch {
      /* Optional. */
    }
    window.history.replaceState(null, "", window.location.pathname);
  };
  const retryDonation = () => {
    if (!receipt?.canRetry || !activeReference) return;
    attemptReference.current = activeReference;
    setAmount(receipt.amount);
    selectReference(null);
    setReceipt(null);
    setError("");
    setReceiptError(false);
    setReceiptMissing(false);
    window.history.replaceState(null, "", window.location.pathname);
  };
  const share = async () => {
    const url = PUBLIC_SITE_ORIGIN + "/";
    try {
      if (navigator.share)
        await navigator.share({ title: "Stand with Waki’s mother", url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch {
      /* A cancelled share leaves the appeal unchanged. */
    }
  };
  const copyReference = async () => {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(receipt.merchantTransactionId);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <a className="skip" href="#main">
        {lang === "bn" ? "মূল অংশে যান" : "Skip to content"}
      </a>
      <header className="header wrap">
        <a href="/" className="brand">
          <span className="brand-icon">
            <Icon name="heart" />
          </span>
          <span>
            {t.brand}
            <small>{t.brandSub}</small>
          </span>
        </a>
        <nav aria-label={lang === "bn" ? "প্রধান নেভিগেশন" : "Main navigation"}>
          <a href="#story">{t.storyNav}</a>
          <a href={DOCUMENTS} target="_blank" rel="noopener noreferrer">
            {t.documents}
          </a>
        </nav>
        <div className="language" aria-label="Language">
          <button
            lang="bn"
            aria-pressed={lang === "bn"}
            onClick={() => setLang("bn")}
          >
            বাংলা
          </button>
          <button
            lang="en"
            aria-pressed={lang === "en"}
            onClick={() => setLang("en")}
          >
            EN
          </button>
        </div>
      </header>
      <main id="main">
        <section className="hero wrap">
          <div className="hero-copy">
            <p className="eyebrow">
              <span />
              {t.eyebrow}
            </p>
            <h1>{t.headline}</h1>
            <p className="intro">{t.intro}</p>
            <div className="hero-actions">
              <a href="#donate" className="button primary">
                {t.donateNav}
                <Icon name="arrow" />
              </a>
              <button className="quiet" onClick={share}>
                <Icon name="share" />
                {copied ? t.copied : t.share}
              </button>
            </div>
            <div className="deadline">
              <span className="date-mark">
                07<small>JAN</small>
              </span>
              <span>
                <small>{t.deadline}</small>
                <strong>{t.date}</strong>
              </span>
            </div>
            <div className="care-art" aria-hidden="true">
              <svg viewBox="0 0 350 190">
                <path
                  className="art-arch"
                  d="M80 190V90a95 95 0 0 1 190 0v100"
                />
                <path
                  className="art-stem"
                  d="M174 192c-9-49 20-90 9-142m-5 78c-15-30-53-29-64-59 39-1 66 26 64 59Zm5-36c32-1 45-28 47-47-32 6-48 23-47 47Z"
                />
                <path
                  className="art-flower"
                  d="M183 58c-26-4-33-27-20-30-3-25 21-29 25-12 22-19 40 1 22 14 21 11 10 33-9 21-1 20-21 22-18 7Z"
                />
                <path className="art-ground" d="M29 190h294" />
              </svg>
              <div>
                <Icon name="heart" />
                <p>{t.care}</p>
                <small>{t.careSub}</small>
              </div>
            </div>
          </div>
          <aside id="donate" className="donation-card" aria-label={t.fundTitle}>
            <div className="card-kicker">
              <span className="tiny-heart">♡</span>
              <span>{lang === "bn" ? "একসাথে সম্ভব" : "TOGETHER, WE CAN"}</span>
            </div>
            <h2>{t.fundTitle}</h2>
            <p className="card-subtitle">{t.fundSub}</p>
            <FundraisingProgress summary={summary} lang={lang} />
            {summaryError && (
              <div className="notice" role="status">
                {t.totalsUnavailable}{" "}
                <button onClick={() => void refreshSummary()}>{t.retry}</button>
              </div>
            )}
            <div className="card-divider" />
            {activeReference ? (
              <section
                className={`receipt ${
                  receipt?.status === "PAID" ? "paid" : ""
                }`}
                aria-live="polite"
              >
                <div className="receipt-symbol">
                  <Icon name={receipt?.status === "PAID" ? "check" : "heart"} />
                </div>
                <h3>
                  {receipt?.status === "PAID"
                    ? t.receiptPaid
                    : t.receiptPending}
                </h3>
                <p>
                  {!receipt
                    ? receiptError
                      ? t.noReceipt
                      : t.checking
                    : receipt.status === "PAID"
                    ? t.receiptPaidSub
                    : ["FAILED", "CANCELLED"].includes(receipt.status)
                    ? t.receiptFailed
                    : t.receiptWaiting}
                </p>
                {error && (
                  <p role="alert" className="error">
                    {error}
                  </p>
                )}
                {receipt && (
                  <>
                    <strong className="receipt-amount">
                      {money(receipt.amount)}
                    </strong>
                    <div className="reference">
                      <small>{t.reference}</small>
                      <code>{receipt.merchantTransactionId}</code>
                      <button onClick={copyReference}>
                        {copied ? t.copied : t.copyReference}
                      </button>
                    </div>
                  </>
                )}
                {receipt?.checkoutUrl && (
                  <button
                    className="button primary full"
                    onClick={() => checkout(receipt.checkoutUrl!)}
                  >
                    {t.resume}
                    <Icon name="arrow" />
                  </button>
                )}
                {receipt?.canRetry && (
                  <button
                    className="button primary full"
                    onClick={retryDonation}
                  >
                    {t.retry}
                    <Icon name="arrow" />
                  </button>
                )}
                {receipt?.status !== "PAID" && (
                  <button
                    className="button outline full"
                    disabled={checking}
                    onClick={() => void checkReceipt()}
                  >
                    {checking ? t.checking : t.check}
                  </button>
                )}
                {(receipt?.status === "PAID" ||
                  receipt?.canStartNew ||
                  receiptMissing) && (
                  <button className="quiet receipt-back" onClick={newDonation}>
                    {receipt?.status === "PAID" || receiptMissing
                      ? t.back
                      : t.another}
                    <Icon name="arrow" />
                  </button>
                )}
                <a className="contact-mini" href="tel:+8801857879754">
                  {t.contact}: +880 1857-879754
                </a>
              </section>
            ) : (
              <form onSubmit={submit}>
                <fieldset disabled={busy}>
                  <legend>{t.choose}</legend>
                  <div className="amounts">
                    {[500, 1000, 2000, 5000].map((value) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={amount === String(value)}
                        onClick={() => {
                          setAmount(String(value));
                          setError("");
                        }}
                      >
                        {money(value)}
                      </button>
                    ))}
                  </div>
                  <label className="custom-amount">
                    <span>{t.custom}</span>
                    <div>
                      <b>৳</b>
                      <input
                        aria-label={t.custom}
                        inputMode="decimal"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        maxLength={12}
                      />
                    </div>
                  </label>
                  <label>
                    {t.name}
                    <input
                      name="name"
                      autoComplete="name"
                      placeholder={t.namePlaceholder}
                      required
                      minLength={2}
                      maxLength={120}
                    />
                  </label>
                  <div className="contact-fields">
                    <label>
                      {t.email}
                      <input
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder={t.emailPlaceholder}
                        required
                        maxLength={254}
                      />
                    </label>
                    <label>
                      {t.phone}
                      <input
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        inputMode="tel"
                        placeholder={t.phonePlaceholder}
                        required
                        minLength={8}
                        maxLength={25}
                      />
                    </label>
                  </div>
                </fieldset>
                {error && (
                  <p role="alert" className="error">
                    {error}
                  </p>
                )}
                {summary && !summary.acceptingPayments && (
                  <p className="notice" role="status">
                    {t.unavailable}
                  </p>
                )}
                <button
                  className="button primary full pay-button"
                  disabled={busy || !summary?.acceptingPayments || summaryError}
                  type="submit"
                >
                  <Icon name="lock" />
                  {busy ? t.preparing : t.pay}
                  {!busy && <Icon name="arrow" />}
                </button>
                <p className="payment-methods-note">
                  <Icon name="lock" />
                  <span>{t.paymentMethods}</span>
                </p>
                <p className="privacy-note">{t.privacy}</p>
                <p className="merchant-note">{t.merchant}</p>
              </form>
            )}
          </aside>
        </section>
        <div className="gentle-band">
          <div className="wrap">
            <Icon name="heart" />
            <p>{t.small}</p>
            <span>♡</span>
          </div>
        </div>
        <section className="story wrap" id="story">
          <div className="section-heading">
            <p className="eyebrow">{t.aboutKicker}</p>
            <h2>{t.aboutTitle}</h2>
            <div className="story-rule" />
          </div>
          <div className="story-text">
            <p>{t.about1}</p>
            <p>{t.about2}</p>
            <p>{t.about3}</p>
            <div className="earlier">
              <span className="earlier-icon">↗</span>
              <div>
                <small>{t.earlierLabel}</small>
                <strong>{t.earlier}</strong>
                <p>{t.earlierNote}</p>
              </div>
            </div>
          </div>
        </section>
        <section className="trust wrap">
          <a
            className="documents-card"
            href={DOCUMENTS}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="tile-icon">
              <Icon name="file" />
            </span>
            <div>
              <h3>{t.docsTitle}</h3>
              <p>{t.docsText}</p>
              <span className="tile-link">
                {t.openDocs}
                <Icon name="arrow" />
              </span>
            </div>
          </a>
          <div className="person-card">
            <span className="avatar">WS</span>
            <div>
              <small>{t.contact}</small>
              <h3>{t.waki}</h3>
              <p>{t.contactSub}</p>
              <a href="tel:+8801857879754">
                <Icon name="phone" />
                +880 1857-879754
              </a>
            </div>
          </div>
        </section>
        <section className="faq wrap">
          <h2>{t.faqTitle}</h2>
          <div>
            {[1, 2, 3, 4].map((n) => (
              <details key={n}>
                <summary>
                  {t[`faq${n}` as "faq1"]}
                  <span>+</span>
                </summary>
                <p>{t[`answer${n}` as "answer1"]}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="share-section wrap">
          <span className="share-flower" aria-hidden="true">
            ✳
          </span>
          <h2>{t.shareTitle}</h2>
          <p>{t.shareText}</p>
          <button className="button outline" onClick={share}>
            <Icon name="share" />
            {copied ? t.copied : t.share}
          </button>
        </section>
      </main>
      <footer className="footer wrap">
        <a className="brand" href="/">
          <span className="brand-icon">
            <Icon name="heart" />
          </span>
          <span>{t.brand}</span>
        </a>
        <div>
          <p>{t.footer}</p>
          <small>{t.source}</small>
        </div>
        <a href="tel:+8801857879754">{t.call} ↗</a>
      </footer>
      <div className="mobile-donate">
        <span>
          {summary ? money(summary.raised) : "—"}
          <small>{t.raised}</small>
        </span>
        <a className="button primary" href="#donate">
          {t.donateNav}
          <Icon name="heart" />
        </a>
      </div>
    </>
  );
}
