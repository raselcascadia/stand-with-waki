import {
  MILESTONE_GOAL,
  PREEXISTING_OFFSET,
  formatMoney,
  type Language,
} from "./campaign";

export { MILESTONE_GOAL, PREEXISTING_OFFSET };

type CampaignTotal = { raised: string; goal: string; donations: number };

export default function FundraisingProgress({
  summary,
  stale = false,
  lang,
}: {
  summary: CampaignTotal | null;
  stale?: boolean;
  lang: Language;
}) {
  const locale = lang === "bn" ? "bn-BD" : "en-BD";
  const serverGoal = summary ? Number(summary.goal) : 0;
  const goal =
    Number.isFinite(serverGoal) && serverGoal >= MILESTONE_GOAL
      ? serverGoal
      : MILESTONE_GOAL;
  const serverRaised = summary ? Number(summary.raised) : 0;
  const hasLiveTotal = Boolean(
    summary &&
      Number.isFinite(serverRaised) &&
      serverRaised >= 0 &&
      Number.isSafeInteger(summary.donations) &&
      summary.donations >= 0
  );
  const totalRaised = hasLiveTotal
    ? PREEXISTING_OFFSET + serverRaised
    : PREEXISTING_OFFSET;
  const percentage = (totalRaised / goal) * 100;
  const ringFill = hasLiveTotal ? Math.min(100, percentage) : 0;
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const percentNumber = new Intl.NumberFormat(locale, {
    maximumFractionDigits: percentage >= 1 ? 1 : 2,
  });
  const percentageText =
    percentage > 0 && percentage < 0.01
      ? `<${number.format(0.01)}%`
      : `${percentNumber.format(percentage)}%`;

  return (
    <section
      className="progress-card"
      aria-label={lang === "bn" ? "তহবিল সংগ্রহের অগ্রগতি" : "Fundraising progress"}
    >
      <div className="fund-overview">
        <div
          className="fund-ring"
          role="progressbar"
          aria-label={lang === "bn" ? "সংগৃহীত শতাংশ" : "Funded"}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={hasLiveTotal ? Number(ringFill.toFixed(1)) : undefined}
          aria-valuetext={!hasLiveTotal ? undefined : `${percentageText} ${
            lang === "bn" ? "সংগৃহীত" : "funded"
          }`}
        >
          <svg viewBox="0 0 128 128" aria-hidden="true">
            <circle className="fund-ring-track" cx="64" cy="64" r="53" />
            <circle
              className="fund-ring-fill"
              cx="64"
              cy="64"
              r="53"
              pathLength="100"
              strokeDasharray={`${ringFill} 100`}
              strokeLinecap={ringFill > 0 ? "round" : "butt"}
            />
          </svg>
          <div className="fund-ring-label">
            <strong>{hasLiveTotal ? percentageText : "—"}</strong>
          </div>
        </div>
        <div className="fund-summary">
          <span className="fund-raised-label">
            {lang === "bn" ? "মোট সংগৃহীত" : "Raised"}
          </span>
          <strong className="fund-raised-amount" data-testid="raised-total">
            {hasLiveTotal ? formatMoney(totalRaised, lang) : "—"}
          </strong>
          {stale && <small role="status">{hasLiveTotal
            ? (lang === "bn" ? "সর্বশেষ পাওয়া হিসাব। আবার আপডেটের চেষ্টা চলছে।" : "Last known total. Retrying the update.")
            : (lang === "bn" ? "লাইভ হিসাব পাওয়া যায়নি। আবার চেষ্টা চলছে।" : "Live total unavailable. Retrying.")}</small>}
          <div className="fund-meta">
            <div>
              <span>{lang === "bn" ? "লক্ষ্য" : "Target"}</span>
              <strong>{formatMoney(goal, lang)}</strong>
            </div>
            <div>
              <span>{lang === "bn" ? "সময়সীমা" : "Deadline"}</span>
              <strong>{lang === "bn" ? "১৫ জানু ২০২৭" : "15 Jan 2027"}</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
