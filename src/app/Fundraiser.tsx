"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import FundraisingProgress from "./FundraisingProgress";
import {
  DOCUMENTS,
  Icon,
  PUBLIC_SITE_ORIGIN,
  SiteHeader,
  UUID,
  useCampaignSummary,
  useLanguage,
} from "./campaign";

const MANUAL_BANKS = [
  {
    bank: "United Commercial Bank (UCB)",
    holder: "RAHIMA BEGUM",
    account: "0523209000000065",
    branch: "Anderkilla Branch, Chattogram",
    routing: "245150465",
  },
  {
    bank: "Dutch-Bangla Bank PLC",
    holder: "MASRAKA SULTANA",
    account: "1331580088287",
    branch: "Muradpur Branch",
    routing: "090155323",
  },
  {
    bank: "BRAC Bank PLC",
    holder: "Sayed Md Waki Assami",
    account: "1078397100001",
    branch: "Karwan Bazar Branch",
    routing: "060261397",
  },
] as const;

const MANUAL_MFS = [
  {
    method: { bn: "বিকাশ (bKash)", en: "bKash" },
    number: "01857879754",
    owner: "Waki",
  },
  {
    method: { bn: "নগদ + বিকাশ (Nagad + bKash)", en: "Nagad + bKash" },
    number: "01703806595",
    owner: "Dip",
  },
] as const;

const MANUAL_QUERIES = [
  { label: "01857879754", href: "tel:+8801857879754", owner: "Waki" },
  { label: "01572970707", href: "tel:+8801572970707", owner: "Waki" },
] as const;

const text = {
  bn: {
    donateNav: "সহযোগিতা করুন",
    headline: (
      <>
        আপনার একটু সহযোগিতা,
        <br />
        <em>অনেকটা আশা।</em>
      </>
    ),
    intro: (
      <>
        আমাদের বন্ধু <strong>Waki As Sami</strong>-এর মা <strong>Stage IIIB ব্রেস্ট ক্যানসারের</strong> সঙ্গে লড়ছেন। তাঁর অস্ত্রোপচার ও পরবর্তী চিকিৎসার জন্য পাশে দাঁড়ান। <strong>১৫ জানুয়ারির প্রথম লক্ষ্য ৳১২ লাখ</strong> পূরণে আপনার সহায়তা প্রয়োজন।
      </>
    ),
    small: "কোনো অনুদানই ছোট নয়। প্রতিটি সহযোগিতাই মূল্যবান।",
    storyHeading: "গল্প",
    storyLead: "আমাদের বন্ধুর পাশে,\nতাঁর মায়ের জন্য।",
    aboutSummary: (
      <>
        ঢাকা বিশ্ববিদ্যালয়ের CSE (২০২০–২১, ২৭তম ব্যাচ)-এর শিক্ষার্থী Waki As
        Sami-এর মা <strong>Stage IIIB ব্রেস্ট ক্যানসারের</strong> চিকিৎসা নিচ্ছেন।
        ১ সেপ্টেম্বর রোগ নির্ণয়ের পর থেকে ইতোমধ্যে প্রায় ৳৬.৫–৭ লাখ ব্যয়
        হয়েছে; <strong>১৫ জানুয়ারির মধ্যে প্রথম লক্ষ্য ৳১২ লাখ</strong>{" "}
        (৳৫.৫০ লাখ সংগৃহীত)।
      </>
    ),
    seeMore: "আরও দেখুন",
    aboutDetail1: (
      <>
        ১ সেপ্টেম্বর রোগ নির্ণয়ের পর থেকে কেমোথেরাপি, HER2-টার্গেটেড থেরাপি,
        মেডিকেল পরীক্ষা, চিকিৎসকের পরামর্শ ও ওষুধপত্রে পরিবার ইতোমধ্যে প্রায়{" "}
        <strong>৳৬.৫–৭ লাখ</strong> ব্যয় করেছে।
      </>
    ),
    aboutDetail2: (
      <>
        চিকিৎসকদের পরামর্শ অনুযায়ী ৬ষ্ঠ সাইকেল কেমোথেরাপির পর অস্ত্রোপচারের
        পরিকল্পনা করা হয়েছে। অস্ত্রোপচার, বাকি টার্গেটেড থেরাপি ও পরবর্তী
        রেডিওথেরাপিসহ চিকিৎসার পরবর্তী ধাপগুলোর জন্য আরও প্রায়{" "}
        <strong>৳২০–২৫ লাখ</strong> প্রয়োজন।
      </>
    ),
    aboutDetail3: (
      <>
        Stage III পর্যায়ে থাকায় বিলম্ব না করে সময়মতো চিকিৎসা চালিয়ে যাওয়া
        অত্যন্ত জরুরি। ১৫ জানুয়ারির মধ্যে প্রথম ধাপে ৳১২ লাখ সংগ্রহের লক্ষ্য
        নেওয়া হয়েছে—যার মধ্যে পূর্বের ও অফলাইন সংগ্রহসহ{" "}
        <strong>৳৫.৫০ লাখ</strong> ইতোমধ্যে জমা হয়েছে। এই পেজের প্রতিটি
        নিশ্চিত অনলাইন অনুদান সরাসরি সেই হিসাবে যোগ হচ্ছে।
      </>
    ),
    docsTitle: "মেডিকেল নথি",
    docsText: "পরিবারের দেওয়া মেডিকেল রিপোর্ট ও খরচের প্রাক্কলন দেখুন।",
    contactHeading: "যোগাযোগ",
    contactSub: "চিকিৎসার অগ্রগতি, অনুদান বা তহবিলের হিসাব জানতে সরাসরি কথা বলুন।",
    contactRole: "CSE, ঢাকা বিশ্ববিদ্যালয় · ২০২০–২১ (২৭তম ব্যাচ)",
    waki: "Waki As Sami",
    othersLabel: "অন্যান্য / CSEDU প্রতিনিধি",
    repName: "Dip Durlov",
    repDetails: "CSE, ঢাকা বিশ্ববিদ্যালয় · ২৭তম ব্যাচ",
    faqHeading: "প্রশ্ন",
    faqLead: "সহজ ও পরিষ্কার উত্তর",
    faq1: "এই পেজের হিসাব কীভাবে আপডেট হয়?",
    answer1:
      "পূর্বের সংগৃহীত ৳৫.৫০ লাখের সঙ্গে পেমেন্ট গেটওয়েতে নিশ্চিত হওয়া প্রতিটি অনুদান সরাসরি যোগ হয়। ব্যর্থ বা অসম্পূর্ণ পেমেন্ট গণনা হয় না।",
    faq2: "কোনোভাবেই পেমেন্ট না করা গেলে কী করবেন?",
    manualIntro:
      "অনলাইনে পেমেন্ট সম্পন্ন করা না গেলে নিচের যেকোনো ব্যাংক হিসাব বা মোবাইল ব্যাংকিংয়ের মাধ্যমে অনুদান পাঠাতে পারেন:",
    bankHeading: "ব্যাংক হিসাব",
    holderLabel: "নাম",
    accountLabel: "হিসাব নম্বর",
    branchLabel: "শাখা",
    routingLabel: "রাউটিং নম্বর",
    mfsHeading: "মোবাইল ব্যাংকিং",
    queryHeading: "যেকোনো তথ্যের জন্য যোগাযোগ",
    faq3: "টাকা কেটেছে, কিন্তু নিশ্চিত দেখাচ্ছে না?",
    answer3:
      "আবার পেমেন্ট করবেন না। রেফারেন্সটি রেখে কিছুক্ষণ পর স্ট্যাটাস দেখুন, অথবা সেই রেফারেন্স নিয়ে Waki-কে কল করুন।",
    faq4: "তথ্য না দিয়েও কি অনুদান দেওয়া যাবে?",
    answer4:
      "হ্যাঁ। পেমেন্ট সম্পন্ন হলে তথ্য দেওয়ার ঐচ্ছিক ফর্ম আসবে—চাইলে তথ্য দিতে পারেন অথবা Skip করতে পারেন। কোনো ব্যক্তিগত তথ্য প্রকাশ করা হয় না।",
    share: "শেয়ার করুন",
    copied: "কপি হয়েছে",
    care: "একজন মায়ের মুখে\nআবার হাসি ফোটার আশায়।",
    careSub: "বন্ধুত্ব থেকে একটি উদ্যোগ",
    brand: "Stand with Waki",
  },
  en: {
    donateNav: "Contribute",
    headline: (
      <>
        A little support.
        <br />
        <em>A lot of hope.</em>
      </>
    ),
    intro: (
      <>
        Our friend <strong>Waki As Sami</strong>’s mother is battling <strong>Stage IIIB breast cancer</strong>. Stand with his family for her surgery and ongoing treatment. Every contribution brings us closer to our <strong>Jan 15 goal of ৳12 lakh</strong>.
      </>
    ),
    small: "No contribution is too small. Every bit of support matters.",
    storyHeading: "Story",
    storyLead: "Beside our friend.\nFor his mother.",
    aboutSummary: (
      <>
        Waki As Sami (CSE, University of Dhaka, 2020–21, 27th batch) is raising
        funds for his mother’s <strong>Stage IIIB breast cancer</strong>{" "}
        treatment. Since her diagnosis on September 1, around ৳6.5–7 lakh has
        already been spent; our first milestone is{" "}
        <strong>৳12 lakh by January 15</strong> (৳5.50 lakh collected).
      </>
    ),
    seeMore: "See more",
    aboutDetail1: (
      <>
        Since her diagnosis on September 1, the family has already spent
        approximately <strong>৳6.5–7 lakh</strong> on chemotherapy,
        HER2-targeted therapy, medical tests, consultations, and medicines.
      </>
    ),
    aboutDetail2: (
      <>
        As advised by the doctors, surgery is planned after the 6th cycle of
        chemotherapy. The planned surgery, remaining targeted therapy, and
        subsequent radiotherapy are estimated to require an additional{" "}
        <strong>৳20–25 lakh</strong>.
      </>
    ),
    aboutDetail3: (
      <>
        Because her condition is already at Stage III, proceeding without delay
        is crucial. Our first milestone is ৳12 lakh by January 15, toward which{" "}
        <strong>৳5.50 lakh</strong> (from earlier and offline contributions) has
        already been collected. Confirmed online donations on this page add
        directly on top of that balance.
      </>
    ),
    docsTitle: "Medical documents",
    docsText: "Review the family’s medical reports and hospital cost estimates.",
    contactHeading: "Contact",
    contactSub: "Speak directly for treatment updates, donation questions, or fund details.",
    contactRole: "CSE, University of Dhaka · 2020–21 (27th Batch)",
    waki: "Waki As Sami",
    othersLabel: "Others / CSEDU Representative",
    repName: "Dip Durlov",
    repDetails: "CSE, University of Dhaka · 27th Batch",
    faqHeading: "Questions",
    faqLead: "Clear answers",
    faq1: "How does the total update?",
    answer1:
      "Confirmed online donations are added automatically on top of the ৳5.50 lakh preexisting balance. Failed or incomplete payments are excluded.",
    faq2: "What if online payment doesn’t work at all?",
    manualIntro:
      "If you are unable to pay through the online checkout, you can send your contribution directly via any of the manual methods below:",
    bankHeading: "Bank details",
    holderLabel: "Name",
    accountLabel: "Account No.",
    branchLabel: "Branch",
    routingLabel: "Routing No.",
    mfsHeading: "Mobile banking",
    queryHeading: "Contact for any queries",
    faq3: "I was debited, but status is still pending?",
    answer3:
      "Please do not pay again. Keep your reference, check status again shortly, or call Waki with it.",
    faq4: "Can I contribute without sharing my details?",
    answer4:
      "Yes. Optional details are only asked after payment completes and can be skipped anytime. Donor information is never published.",
    share: "Share appeal",
    copied: "Copied",
    care: "For the hope of seeing\na mother smile again.",
    careSub: "An initiative born from friendship",
    brand: "Stand with Waki",
  },
};

export default function Fundraiser() {
  const router = useRouter();
  const [lang, setLang] = useLanguage();
  const t = text[lang];
  const { summary, summaryError } = useCampaignSummary();
  const [storyOpen, setStoryOpen] = useState(false);
  const storyPanelRef = useRef<HTMLDivElement | null>(null);
  const storyRef = useRef<HTMLElement | null>(null);
  const heroActionsRef = useRef<HTMLDivElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const floatingRef = useRef<HTMLDivElement | null>(null);
  const [showFloating, setShowFloating] = useState(false);
  const [copied, setCopied] = useState(false);

  // Reveal story details automatically if browser "Find in page" matches inside it.
  useEffect(() => {
    const panel = storyPanelRef.current;
    if (!panel) return;
    const onBeforeMatch = () => setStoryOpen(true);
    panel.addEventListener("beforematch", onBeforeMatch);
    return () => panel.removeEventListener("beforematch", onBeforeMatch);
  }, []);

  // Show the floating action bar only after scrolling toward the story section or past hero actions.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const storyTop =
        storyRef.current?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY;
      const actionsBottom =
        heroActionsRef.current?.getBoundingClientRect().bottom ??
        Number.POSITIVE_INFINITY;
      const next =
        window.scrollY > 120 &&
        (storyTop <= window.innerHeight * 0.65 || actionsBottom <= 24);
      setShowFloating((prev) => {
        if (
          prev &&
          !next &&
          floatingRef.current?.contains(document.activeElement)
        ) {
          mainRef.current?.focus({ preventScroll: true });
        }
        return next;
      });
    };
    const onScrollOrResize = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, []);

  // Preserve payment-gateway return URLs (`/?payment=<uuid>`) by routing to `/donate`.
  useEffect(() => {
    const query = new URLSearchParams(window.location.search).get("payment");
    if (query && UUID.test(query)) {
      router.replace(`/donate?payment=${encodeURIComponent(query)}`);
    }
  }, [router]);

  const share = async () => {
    const url = PUBLIC_SITE_ORIGIN + "/";
    try {
      if (navigator.share)
        await navigator.share({
          title:
            lang === "bn"
              ? "Waki-এর মায়ের চিকিৎসায় পাশে দাঁড়ান"
              : "Stand with Waki’s mother",
          url,
        });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch {
      /* A cancelled share leaves the appeal unchanged. */
    }
  };

  return (
    <>
      <a className="skip" href="#main">
        {lang === "bn" ? "মূল অংশে যান" : "Skip to content"}
      </a>
      <SiteHeader lang={lang} setLang={setLang} storyHref="#story" />

      <main id="main" ref={mainRef} tabIndex={-1}>
        <section className="hero wrap">
          <div className="hero-copy">
            <h1>{t.headline}</h1>
            <p className="intro">{t.intro}</p>
            <div className="hero-actions" ref={heroActionsRef}>
              <Link href="/donate" className="button primary">
                {t.donateNav}
                <Icon name="arrow" />
              </Link>
              <button type="button" className="quiet" onClick={share}>
                <Icon name="share" />
                {copied ? t.copied : t.share}
              </button>
            </div>
          </div>

          <FundraisingProgress summary={summary} lang={lang} stale={summaryError} />
        </section>

        <div className="gentle-band">
          <div className="wrap">
            <p>{t.small}</p>
          </div>
        </div>

        <section className="story wrap" id="story" ref={storyRef}>
          <div className="section-heading">
            <h2 className="story-word">{t.storyHeading}</h2>
            <p className="story-lead">{t.storyLead}</p>
            <div className="story-rule" />
          </div>
          <div className="story-text">
            <p>{t.aboutSummary}</p>
            {!storyOpen && (
              <button
                type="button"
                className="story-more-btn"
                aria-expanded={false}
                aria-controls="story-more-panel"
                onClick={() => setStoryOpen(true)}
              >
                <span>{t.seeMore}</span>
                <span aria-hidden="true">+</span>
              </button>
            )}
            <div
              id="story-more-panel"
              ref={storyPanelRef}
              {...(!storyOpen
                ? ({ hidden: "until-found" } as Record<string, unknown>)
                : {})}
            >
              <div className="story-more-body">
                <p>{t.aboutDetail1}</p>
                <p>{t.aboutDetail2}</p>
                <p>{t.aboutDetail3}</p>
              </div>
            </div>
            <a
              className="documents-card"
              href={DOCUMENTS}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="tile-icon">
                <Icon name="file" />
              </span>
              <div className="tile-body">
                <h3>{t.docsTitle}</h3>
                <p>{t.docsText}</p>
              </div>
              <span className="tile-arrow" aria-hidden="true">
                <Icon name="arrow" />
              </span>
            </a>
          </div>
        </section>

        <section className="contact-section wrap" id="contact">
          <div className="section-heading">
            <h2 className="section-title">{t.contactHeading}</h2>
            <p className="section-sub">{t.contactSub}</p>
            <div className="story-rule" />
          </div>
          <div className="person-card">
            <h3>{t.waki}</h3>
            <p>{t.contactRole}</p>
            <div className="rep-links">
              <a href="tel:+8801857879754">
                <Icon name="phone" />
                +880 1857-879754
              </a>
              <a href="tel:+8801572970707">
                <Icon name="phone" />
                +880 1572-970707
              </a>
              <a href="mailto:wakias9254@gmail.com">
                <Icon name="mail" />
                wakias9254@gmail.com
              </a>
            </div>
            <details className="contact-others">
              <summary>
                <span>{t.othersLabel}</span>
                <Icon name="chevron" />
              </summary>
              <div className="contact-others-body">
                <h4>{t.repName}</h4>
                <p>{t.repDetails}</p>
                <div className="rep-links">
                  <a href="tel:+8801703806595">
                    <Icon name="phone" />
                    +8801703806595
                  </a>
                  <a href="mailto:dipdurlov@fa.bingo">
                    <Icon name="mail" />
                    dipdurlov@fa.bingo
                  </a>
                </div>
              </div>
            </details>
          </div>
        </section>

        <section className="faq wrap">
          <div className="section-heading">
            <h2 className="section-title">{t.faqHeading}</h2>
            <p className="section-sub">{t.faqLead}</p>
            <div className="story-rule" />
          </div>
          <div>
            {[
              { id: "updates", q: t.faq1, body: <p>{t.answer1}</p> },
              {
                id: "manual",
                q: t.faq2,
                body: (
                  <div className="faq-manual">
                    <p>{t.manualIntro}</p>
                    <div className="faq-manual-group">
                      <h4>{t.bankHeading}</h4>
                      <div className="faq-bank-list">
                        {MANUAL_BANKS.map((item) => (
                          <div className="faq-bank-item" key={item.account}>
                            <strong>{item.bank}</strong>
                            <span>
                              {t.holderLabel}: {item.holder}
                            </span>
                            <span>
                              {t.accountLabel}:{" "}
                              <span className="num">{item.account}</span>
                            </span>
                            <span>
                              {t.branchLabel}: {item.branch}
                            </span>
                            <span>
                              {t.routingLabel}:{" "}
                              <span className="num">{item.routing}</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="faq-manual-group">
                      <h4>{t.mfsHeading}</h4>
                      {MANUAL_MFS.map((item) => (
                        <p className="faq-manual-line" key={item.number}>
                          {item.method[lang]} —{" "}
                          <span className="num">{item.number}</span> (
                          {item.owner})
                        </p>
                      ))}
                    </div>
                    <div className="faq-manual-group">
                      <h4>{t.queryHeading}</h4>
                      <div className="faq-manual-links">
                        {MANUAL_QUERIES.map((item) => (
                          <a href={item.href} key={item.href}>
                            {item.label} ({item.owner})
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                ),
              },
              { id: "pending", q: t.faq3, body: <p>{t.answer3}</p> },
              { id: "privacy", q: t.faq4, body: <p>{t.answer4}</p> },
            ].map((item) => (
              <details key={item.id}>
                <summary>
                  {item.q}
                  <span>+</span>
                </summary>
                {item.body}
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer wrap">
        <Link className="brand" href="/">
          <span className="brand-icon">
            <Icon name="heart" />
          </span>
          <span>{t.brand}</span>
        </Link>
        <div className="care-art footer-care" aria-hidden="true">
          <svg viewBox="0 0 350 190">
            <path
              className="art-arch"
              d="M178 12C224 10 268 48 264 96C260 144 222 178 172 176C122 174 86 142 88 92C90 42 132 14 178 12Z"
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
            <p>{t.care}</p>
            <small>{t.careSub}</small>
          </div>
        </div>
      </footer>

      <div
        ref={floatingRef}
        className={`mobile-donate${showFloating ? " is-visible" : ""}`}
      >
        <button
          type="button"
          className="button outline mobile-share"
          aria-label={copied ? t.copied : t.share}
          title={copied ? t.copied : t.share}
          onClick={share}
        >
          <Icon name={copied ? "check" : "share"} />
        </button>
        <Link className="button primary mobile-help" href="/donate">
          {t.donateNav}
          <Icon name="heart" />
        </Link>
      </div>
    </>
  );
}
