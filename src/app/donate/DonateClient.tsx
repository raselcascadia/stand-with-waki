"use client";

import { reserveAttempt, releaseAttempt } from "./attempt";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  CHECKOUT_PLACEHOLDERS,
  CampaignRequestError,
  DONOR_DETAILS_URL,
  Icon,
  SiteHeader,
  UUID,
  api,
  detailsKey,
  formatMoney,
  normalizeDigits,
  pendingKey,
  useCampaignSummary,
  useLanguage,
  type DonorDetailsRecord,
  type Receipt,
} from "../campaign";

const text = {
  bn: {
    backAppeal: "আবেদনে ফিরে যান",
    fundTitle: "চিকিৎসায় সহযোগিতা করুন",
    choose: "পরিমাণ বেছে নিন",
    custom: "অন্য পরিমাণ",
    pay: "নিরাপদে Donate করুন",
    preparing: "পেমেন্ট পেজ প্রস্তুত হচ্ছে…",
    checkoutNote:
      "পেমেন্ট সম্পন্ন হওয়ার পর চাইলে আপনার তথ্য দিতে বা Skip করতে পারবেন।",
    unavailable:
      "এই মুহূর্তে Checkout চালু নেই। কিছুক্ষণ পর চেষ্টা করুন অথবা Waki-কে কল করুন।",
    totalsUnavailable: "লাইভ অনলাইন হিসাব এখন লোড করা যাচ্ছে না।",
    retry: "আবার চেষ্টা করুন",
    contact: "যোগাযোগ",
    receiptPending: "অনুদানের অবস্থা",
    review:
      "পেমেন্টটি যাচাই করা হচ্ছে। আবার টাকা পাঠাবেন না। রেফারেন্সটি কপি করে Waki-কে জানান।",
    expired: "পেমেন্টের সময় শেষ হয়েছে। টাকা কেটে থাকলে আবার পেমেন্ট করবেন না।",
    confirmRetry:
      "আগের পেমেন্টে টাকা কাটেনি বলে নিশ্চিত? টাকা কেটে থাকলে বাতিল করুন এবং Waki-কে জানান।",
    checkingLate:
      "সর্বশেষ অবস্থা জানা যায়নি। আবার টাকা পাঠাবেন না। কিছুক্ষণ পর Status দেখুন।",
    receiptPaid: "পাশে থাকার জন্য ধন্যবাদ।",
    receiptPaidSub:
      "আপনার অনুদান নিশ্চিত হয়েছে এবং মোট সংগৃহীত হিসাবে যোগ হয়েছে।",
    receiptWaiting:
      "পেমেন্ট নিশ্চিত হওয়ার অপেক্ষায়। টাকা কেটে থাকলে আবার পেমেন্ট করবেন না।",
    receiptFailed:
      "এই পেমেন্টটি সম্পন্ন হয়নি। টাকা কেটে থাকলে নতুন পেমেন্টের আগে Waki-কে কল করুন।",
    reference: "Payment reference",
    copyReference: "কপি করুন",
    copied: "কপি হয়েছে",
    check: "Status আবার দেখুন",
    resume: "পেমেন্ট পেজে যান",
    another: "নতুন অনুদান শুরু করুন",
    back: "মূল পাতায় ফিরে যান",
    checking: "পেমেন্টের তথ্য দেখা হচ্ছে…",
    noReceipt:
      "এই রেফারেন্সের তথ্য পাওয়া যাচ্ছে না। আবার চেক করুন অথবা Waki-কে কল করুন।",
    detailsTitle: "আপনার তথ্য দিন (ঐচ্ছিক)",
    detailsSub:
      "চাইলে নাম, যোগাযোগ বা কোনো বার্তা দিতে পারেন—অথবা নিচে Skip করুন।",
    name: "নাম (Name)",
    email: "ইমেইল (Email)",
    phone: "ফোন (Phone)",
    note: "বার্তা বা বাড়তি তথ্য (ঐচ্ছিক)",
    namePlaceholder: "আপনার নাম",
    emailPlaceholder: "you@example.com",
    phonePlaceholder: "+880 1XXX-XXXXXX",
    notePlaceholder: "কোনো বার্তা বা তথ্য লিখতে চাইলে…",
    saveDetails: "তথ্য সংরক্ষণ করুন",
    savingDetails: "সংরক্ষণ হচ্ছে…",
    skipDetails: "Skip করুন",
    detailsSaved: "ধন্যবাদ! আপনার তথ্য এই রসিদের সঙ্গে সংরক্ষিত হয়েছে।",
    detailsSkipped: "তথ্য দেওয়া Skip করা হয়েছে।",
    editDetails: "পরিবর্তন করুন",
    addDetails: "তথ্য দিন",
    emailError: "সঠিক Email ঠিকানা দিন অথবা ঘরটি খালি রাখুন।",
    phoneError: "৮–১৫ সংখ্যার সঠিক Phone number দিন অথবা ঘরটি খালি রাখুন।",
    detailsSaveError: "তথ্য পাঠানো যায়নি। আবার চেষ্টা করুন অথবা Skip করুন।",
    amountError:
      "৳১০ থেকে ৳৫,০০,০০০-এর মধ্যে একটি পরিমাণ লিখুন (সর্বোচ্চ দুই ঘর দশমিক)।",
    localPreviewError:
      "স্থানীয় প্রিভিউ মোডে লাইভ পেমেন্ট চালু নেই। অনুদান সম্পন্ন করতে লাইভ ওয়েবসাইট ব্যবহার করুন।",
    networkError:
      "সংযোগে সমস্যা হয়েছে। আপনার রেফারেন্সটি রেখে স্ট্যাটাস চেক করুন।",
  },
  en: {
    backAppeal: "Back to the appeal",
    fundTitle: "Support her treatment",
    choose: "Choose an amount",
    custom: "Other amount",
    pay: "Donate securely",
    preparing: "Preparing payment…",
    checkoutNote:
      "Optional contact details can be added or skipped after payment.",
    unavailable:
      "Checkout is temporarily unavailable. Try again shortly or call Waki.",
    totalsUnavailable: "Could not load the latest online total right now.",
    retry: "Try again",
    contact: "Contact",
    receiptPending: "Contribution status",
    review:
      "This payment needs review. Please do not pay again. Copy the reference and contact Waki.",
    expired: "Checkout expired. If money was deducted, do not pay again.",
    confirmRetry:
      "Are you sure your previous payment was not debited? If you were charged, cancel and contact Waki.",
    checkingLate:
      "We could not confirm the latest status. Please check again before paying.",
    receiptPaid: "Thank you for standing beside them.",
    receiptPaidSub: "Your contribution is confirmed and included in the total.",
    receiptWaiting:
      "Waiting for confirmation. If you were debited, please do not pay again.",
    receiptFailed:
      "This payment was not completed. If debited, contact Waki before retrying.",
    reference: "Payment reference",
    copyReference: "Copy",
    copied: "Copied",
    check: "Check status",
    resume: "Continue to payment",
    another: "Start a new contribution",
    back: "Back to the appeal",
    checking: "Checking payment…",
    noReceipt:
      "Could not retrieve this reference yet. Check again or call Waki.",
    detailsTitle: "Your details (optional)",
    detailsSub:
      "Add your name, contact info, or a short note if you’d like — or skip.",
    name: "Name",
    email: "Email",
    phone: "Phone",
    note: "Message or details (optional)",
    namePlaceholder: "Your name",
    emailPlaceholder: "you@example.com",
    phonePlaceholder: "+880 1XXX-XXXXXX",
    notePlaceholder: "Add a short note or details…",
    saveDetails: "Save details",
    savingDetails: "Saving…",
    skipDetails: "Skip",
    detailsSaved: "Thank you! Your details have been saved for this receipt.",
    detailsSkipped: "Details skipped.",
    editDetails: "Edit",
    addDetails: "Add details",
    emailError: "Enter a valid email address or leave it blank.",
    phoneError: "Enter an 8–15 digit phone number or leave it blank.",
    detailsSaveError: "Could not submit details right now. Try again or skip.",
    amountError:
      "Enter an amount from ৳10 to ৳500,000 with up to two decimal places.",
    localPreviewError:
      "Live checkout is unavailable in local preview. Use the deployed site to complete a donation.",
    networkError:
      "Connection interrupted. Keep your reference and check status.",
  },
};

export default function DonateClient() {
  const router = useRouter();
  const [lang, setLang] = useLanguage();
  const t = text[lang];
  const { summary, summaryError, isLocalPreview, refreshSummary } =
    useCampaignSummary();

  const [amount, setAmount] = useState("1000");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [activeReference, setActiveReference] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [receiptMissing, setReceiptMissing] = useState(false);

  const [donorDetails, setDonorDetails] = useState<DonorDetailsRecord | null>(
    null
  );
  const [editingDetails, setEditingDetails] = useState(false);
  const [detailsBusy, setDetailsBusy] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);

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
  const submitting = useRef(false);
  const receiptCheckInFlight = useRef(false);

  const money = (value: string | number) => formatMoney(value, lang);

  useEffect(() => {
    live.current = true;
    const query = new URLSearchParams(window.location.search).get("payment");
    try {
      const saved =
        query && UUID.test(query) ? query : localStorage.getItem(pendingKey);
      if (saved && UUID.test(saved)) selectReference(saved);
    } catch {
      if (query && UUID.test(query)) selectReference(query);
    }
    return () => {
      live.current = false;
    };
  }, [selectReference]);

  useEffect(() => {
    setDetailsError("");
    setEditingDetails(false);
    if (!activeReference) {
      setDonorDetails(null);
      return;
    }
    try {
      const raw = localStorage.getItem(detailsKey(activeReference));
      if (raw) {
        const parsed = JSON.parse(raw) as DonorDetailsRecord;
        if (parsed.status === "saved" || parsed.status === "skipped") {
          setDonorDetails(parsed);
          return;
        }
      }
    } catch {
      /* Storage is optional. */
    }
    setDonorDetails(null);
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
      setError("");
      setReceiptError(false);
      setReceiptMissing(false);
      if (result.status === "PAID") {
        releaseAttempt(pendingKey, activeReference);
        void refreshSummary();
      }
    } catch (err) {
      if (live.current && currentReceiptReference.current === activeReference) {
        setReceiptError(true);
        setReceiptMissing(
          err instanceof CampaignRequestError && err.status === 404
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
    const visibleCheck = () => {
      if (document.visibilityState === "visible") void checkReceipt();
    };
    const timer = setInterval(
      visibleCheck,
      receipt?.status === "PENDING" || !receipt ? 16000 : 60000
    );
    document.addEventListener("visibilitychange", visibleCheck);
    window.addEventListener("pageshow", visibleCheck);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", visibleCheck);
      window.removeEventListener("pageshow", visibleCheck);
    };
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
    if (busy || submitting.current) return;
    const normalized = normalizeDigits(amount.trim());
    if (
      !/^\d+(?:\.\d{1,2})?$/.test(normalized) ||
      Number(normalized) < 10 ||
      Number(normalized) > 500000
    ) {
      setError(t.amountError);
      return;
    }
    if (isLocalPreview) {
      setError(t.localPreviewError);
      return;
    }
    submitting.current = true;
    setBusy(true);
    let reservation;
    try {
      reservation = await reserveAttempt(
        pendingKey,
        UUID,
        attemptReference.current
      );
    } catch {
      setBusy(false);
      submitting.current = false;
      setError(t.networkError);
      return;
    }
    const { reference } = reservation;
    if (!reservation.submit) {
      selectReference(reference);
      setBusy(false);
      submitting.current = false;
      return;
    }
    attemptReference.current = reference;
    setError("");
    try {
      const result = await api<Receipt>("/checkouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference,
          amount: Number(normalized).toFixed(2),
          ...CHECKOUT_PLACEHOLDERS,
        }),
      });
      setReceipt(result);
      selectReference(reference);
      if (result.status === "PAID") {
        releaseAttempt(pendingKey, reference);
        void refreshSummary();
      }
      if (result.checkoutUrl) checkout(result.checkoutUrl);
    } catch {
      setError(t.networkError);
      selectReference(reference);
    } finally {
      submitting.current = false;
      if (live.current) setBusy(false);
    }
  };

  const persistDetailsRecord = (
    reference: string,
    record: DonorDetailsRecord
  ) => {
    setDonorDetails(record);
    setEditingDetails(false);
    setDetailsError("");
    try {
      localStorage.setItem(detailsKey(reference), JSON.stringify(record));
    } catch {
      /* Storage is optional. */
    }
  };

  const skipPostDetails = () => {
    if (!activeReference || detailsBusy) return;
    persistDetailsRecord(activeReference, { status: "skipped" });
  };

  const submitPostDetails = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeReference || !receipt || detailsBusy) return;

    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const phone = normalizeDigits(String(form.get("phone") || "").trim());
    const note = String(form.get("note") || "").trim();

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setDetailsError(t.emailError);
      emailInputRef.current?.focus();
      return;
    }
    if (phone) {
      const digits = phone.replace(/\D/g, "");
      if (
        !/^\+?\d[\d ()-]+$/.test(phone) ||
        digits.length < 8 ||
        digits.length > 15
      ) {
        setDetailsError(t.phoneError);
        phoneInputRef.current?.focus();
        return;
      }
    }

    if (!name && !email && !phone && !note) {
      skipPostDetails();
      return;
    }

    setDetailsBusy(true);
    setDetailsError("");

    if (DONOR_DETAILS_URL) {
      const abort = new AbortController();
      const timeout = setTimeout(() => abort.abort(), 12000);
      try {
        const res = await fetch(DONOR_DETAILS_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: abort.signal,
          body: JSON.stringify({
            reference: activeReference,
            merchantTransactionId: receipt.merchantTransactionId,
            customerName: name || undefined,
            customerEmail: email || undefined,
            customerPhone: phone || undefined,
            note: note || undefined,
          }),
        });
        if (!res.ok) throw new Error();
      } catch {
        if (live.current) {
          setDetailsError(t.detailsSaveError);
          setDetailsBusy(false);
        }
        clearTimeout(timeout);
        return;
      }
      clearTimeout(timeout);
    }

    if (live.current) {
      persistDetailsRecord(activeReference, {
        status: "saved",
        name: name || undefined,
        email: email || undefined,
        phone: phone || undefined,
        note: note || undefined,
      });
      setDetailsBusy(false);
    }
  };

  const leaveOrReset = (goHome: boolean) => {
    selectReference(null);
    setReceipt(null);
    setReceiptError(false);
    setReceiptMissing(false);
    setError("");
    attemptReference.current = null;
    if (activeReference) releaseAttempt(pendingKey, activeReference);
    if (goHome) router.push("/");
    else window.history.replaceState(null, "", "/donate");
  };

  const retryDonation = async () => {
    if (
      !activeReference ||
      !receipt ||
      receiptCheckInFlight.current ||
      !window.confirm(t.confirmRetry)
    )
      return;
    receiptCheckInFlight.current = true;
    setChecking(true);
    setError("");
    try {
      const fresh = await api<Receipt>(
        "/payments/" + encodeURIComponent(activeReference) + "/recheck",
        { method: "POST" }
      );
      if (!live.current || currentReceiptReference.current !== activeReference)
        return;
      setReceipt(fresh);
      if (fresh.status === "PAID") {
        releaseAttempt(pendingKey, activeReference);
        void refreshSummary();
      } else if (fresh.canStartNew && receipt.canStartNew) {
        leaveOrReset(false);
      } else if (fresh.canRetry && receipt.canRetry) {
        attemptReference.current = activeReference;
        setAmount(fresh.amount);
        selectReference(null);
        setReceipt(null);
        setReceiptError(false);
        setReceiptMissing(false);
        window.history.replaceState(null, "", "/donate");
      } else setError(t.checkingLate);
    } catch {
      setError(t.checkingLate);
    } finally {
      receiptCheckInFlight.current = false;
      setChecking(false);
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
      <SiteHeader
        lang={lang}
        setLang={setLang}
        storyHref="/#story"
        contactHref="/#contact"
      />
      <main id="main" className="donate-page wrap">
        <div className="donate-page-head">
          <Link href="/" className="quiet donate-back-link">
            ← {t.backAppeal}
          </Link>
          <h1>{t.fundTitle}</h1>
        </div>

        <aside id="donate" className="donation-card" aria-label={t.fundTitle}>
          {activeReference ? (
            <section
              className={`receipt ${receipt?.status === "PAID" ? "paid" : ""}`}
              aria-live="polite"
            >
              <div className="receipt-symbol">
                <Icon name={receipt?.status === "PAID" ? "check" : "heart"} />
              </div>
              <h3>
                {receipt?.status === "PAID" ? t.receiptPaid : t.receiptPending}
              </h3>
              <p>
                {!receipt
                  ? receiptError
                    ? t.noReceipt
                    : t.checking
                  : receipt.status === "PAID"
                  ? t.receiptPaidSub
                  : receipt.status === "REVIEW_REQUIRED"
                  ? t.review
                  : receipt.status === "EXPIRED"
                  ? t.expired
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
                    <button type="button" onClick={copyReference}>
                      {copied ? t.copied : t.copyReference}
                    </button>
                  </div>
                </>
              )}

              {receipt?.status === "PAID" && (
                <div className="post-details">
                  {!donorDetails || editingDetails ? (
                    <form onSubmit={submitPostDetails} noValidate>
                      <fieldset disabled={detailsBusy}>
                        <h4>{t.detailsTitle}</h4>
                        <p className="post-details-sub">{t.detailsSub}</p>
                        <label htmlFor="post-name">{t.name}</label>
                        <input
                          id="post-name"
                          name="name"
                          autoComplete="name"
                          defaultValue={donorDetails?.name || ""}
                          placeholder={t.namePlaceholder}
                          maxLength={120}
                        />
                        <div className="contact-fields">
                          <div>
                            <label htmlFor="post-email">{t.email}</label>
                            <input
                              ref={emailInputRef}
                              id="post-email"
                              name="email"
                              type="email"
                              autoComplete="email"
                              autoCorrect="off"
                              autoCapitalize="none"
                              spellCheck={false}
                              defaultValue={donorDetails?.email || ""}
                              placeholder={t.emailPlaceholder}
                              maxLength={254}
                            />
                          </div>
                          <div>
                            <label htmlFor="post-phone">{t.phone}</label>
                            <input
                              ref={phoneInputRef}
                              id="post-phone"
                              name="phone"
                              type="tel"
                              autoComplete="tel"
                              inputMode="tel"
                              defaultValue={donorDetails?.phone || ""}
                              placeholder={t.phonePlaceholder}
                              maxLength={25}
                            />
                          </div>
                        </div>
                        <label htmlFor="post-note">{t.note}</label>
                        <textarea
                          id="post-note"
                          name="note"
                          rows={2}
                          defaultValue={donorDetails?.note || ""}
                          placeholder={t.notePlaceholder}
                          maxLength={400}
                        />
                        {detailsError && (
                          <p role="alert" className="error">
                            {detailsError}
                          </p>
                        )}
                        <div className="post-details-actions">
                          <button type="submit" className="button primary">
                            {detailsBusy ? t.savingDetails : t.saveDetails}
                          </button>
                          <button
                            type="button"
                            className="button outline"
                            onClick={skipPostDetails}
                          >
                            {t.skipDetails}
                          </button>
                        </div>
                      </fieldset>
                    </form>
                  ) : (
                    <div className="post-details-status" role="status">
                      <span>
                        {donorDetails.status === "saved"
                          ? t.detailsSaved
                          : t.detailsSkipped}
                      </span>
                      <button
                        type="button"
                        className="link-inline"
                        onClick={() => setEditingDetails(true)}
                      >
                        {donorDetails.status === "saved"
                          ? t.editDetails
                          : t.addDetails}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {receiptError && receipt && <p role="alert">{t.checkingLate}</p>}
              {receipt?.checkoutUrl && !receiptError && (
                <button
                  type="button"
                  className="button primary full"
                  onClick={() => checkout(receipt.checkoutUrl!)}
                >
                  {t.resume}
                  <Icon name="arrow" />
                </button>
              )}
              {receipt?.canRetry && (
                <button
                  type="button"
                  className="button primary full"
                  disabled={checking || receiptError}
                  onClick={retryDonation}
                >
                  {t.retry}
                  <Icon name="arrow" />
                </button>
              )}
              {receipt?.status !== "PAID" && (
                <button
                  type="button"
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
                <button
                  type="button"
                  className="quiet receipt-back"
                  disabled={checking}
                  onClick={() =>
                    receipt?.canStartNew
                      ? void retryDonation()
                      : leaveOrReset(true)
                  }
                >
                  {receipt?.status === "PAID" || receiptMissing
                    ? t.back
                    : t.another}
                  <Icon name="arrow" />
                </button>
              )}
              {!receiptMissing &&
                receipt?.status !== "PAID" &&
                !receipt?.canStartNew && (
                  <Link className="quiet receipt-back" href="/">
                    {t.backAppeal}
                  </Link>
                )}
              <a className="contact-mini" href="tel:+8801857879754">
                {t.contact}: +880 1857-879754
              </a>
            </section>
          ) : (
            <form onSubmit={submit}>
              <fieldset disabled={busy || !!attemptReference.current}>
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
                <label className="custom-amount" htmlFor="donation-amount">
                  <span>{t.custom}</span>
                  <div>
                    <b>৳</b>
                    <input
                      id="donation-amount"
                      inputMode="decimal"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      maxLength={12}
                    />
                  </div>
                </label>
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
              {summaryError && (
                <div className="notice" role="status">
                  {t.totalsUnavailable}{" "}
                  <button type="button" onClick={() => void refreshSummary()}>
                    {t.retry}
                  </button>
                </div>
              )}
              <button
                className="button primary full pay-button"
                disabled={
                  busy ||
                  (!isLocalPreview &&
                    (!summary?.acceptingPayments || summaryError))
                }
                type="submit"
              >
                <Icon name="lock" />
                {busy ? t.preparing : t.pay}
                {!busy && <Icon name="arrow" />}
              </button>
              <p className="payment-methods-note">
                <Icon name="lock" />
                <span>{t.checkoutNote}</span>
              </p>
            </form>
          )}
        </aside>
      </main>
    </>
  );
}
