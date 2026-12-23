type CampaignTotal = { raised: string; goal: string; donations: number };

export default function FundraisingProgress({
  summary,
  lang,
}: {
  summary: CampaignTotal | null;
  lang: "bn" | "en";
}) {
  const locale = lang === "bn" ? "bn-BD" : "en-BD";
  const goal = summary ? Number(summary.goal) : 500000;
  const raised = summary ? Number(summary.raised) : 0;
  const hasTotal = Boolean(
    summary &&
      Number.isFinite(raised) &&
      raised >= 0 &&
      Number.isFinite(goal) &&
      goal > 0 &&
      Number.isSafeInteger(summary.donations) &&
      summary.donations >= 0
  );
  const percentage = hasTotal ? (raised / goal) * 100 : 0;
  const ringFill = Math.min(100, percentage);
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const money = (amount: number) =>
    `৳${new Intl.NumberFormat(locale, {
      minimumFractionDigits: amount % 1 ? 2 : 0,
      maximumFractionDigits: 2,
    }).format(amount)}`;
  const percentNumber = new Intl.NumberFormat(locale, {
    maximumFractionDigits: percentage >= 1 ? 1 : 2,
  });
  const percentageText = !hasTotal
    ? "—"
    : percentage > 0 && percentage < 0.01
    ? `<${number.format(0.01)}%`
    : `${percentNumber.format(percentage)}%`;
  const waiting =
    lang === "bn" ? "অনুদানের হিসাব লোড হচ্ছে" : "Loading fundraising total";

  return (
    <section className="fund-visual" aria-label="Fundraising progress">
      <div className="fund-overview">
        <div
          className="fund-ring"
          role="progressbar"
          aria-label="Funded"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={hasTotal ? ringFill : undefined}
          aria-valuetext={hasTotal ? `${percentageText} funded` : waiting}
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
            <span>Funded</span>
          </div>
        </div>
        <div className="fund-raised">
          <span>Raised on this page</span>
          <strong data-testid="raised-total">
            {hasTotal ? money(raised) : "—"}
          </strong>
          <p>
            {hasTotal
              ? `${number.format(summary!.donations)} ${
                  lang === "bn"
                    ? "টি নিশ্চিত অনুদান"
                    : summary!.donations === 1
                    ? "confirmed contribution"
                    : "confirmed contributions"
                }`
              : waiting}
          </p>
        </div>
      </div>
      <div className="fund-metrics">
        <div>
          <span>
            <i className="metric-goal" aria-hidden="true" />
            Goal
          </span>
          <strong>
            {Number.isFinite(goal) && goal > 0 ? money(goal) : "—"}
          </strong>
        </div>
        <div>
          <span>
            <i className="metric-remaining" aria-hidden="true" />
            Remaining
          </span>
          <strong data-testid="remaining-total">
            {hasTotal
              ? money(Math.max(0, Number((goal - raised).toFixed(2))))
              : "—"}
          </strong>
        </div>
      </div>
      <p className="fund-confirmation">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path
            d="m5 12 4 4L19 6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {lang === "bn"
          ? "শুধু নিশ্চিত হওয়া অনুদান এই হিসাবে যোগ হয়।"
          : "Only confirmed donations are included."}
      </p>
    </section>
  );
}
