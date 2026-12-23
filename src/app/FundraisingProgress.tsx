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
  lang,
}: {
  summary: CampaignTotal | null;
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
  const ringFill = Math.min(100, percentage);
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
          aria-valuenow={Number(ringFill.toFixed(1))}
          aria-valuetext={`${percentageText} ${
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
            <strong>{percentageText}</strong>
            <span>{lang === "bn" ? "সংগৃহীত" : "Funded"}</span>
          </div>
        </div>
        <div className="fund-summary">
          <span className="fund-raised-label">
            {lang === "bn" ? "মোট সংগৃহীত" : "Raised"}
          </span>
          <strong className="fund-raised-amount" data-testid="raised-total">
            {formatMoney(totalRaised, lang)}
          </strong>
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
