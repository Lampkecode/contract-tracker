export function GuidePage() {
  return (
    <article className="guide">
      <h1>Getting started — how to bid</h1>
      <p className="muted">
        A plain-English path from "new LLC" to "submitted a bid." Not legal or tax advice — this is
        the standard way solo shops get set up for federal work.
      </p>

      <section>
        <h2>1. Get registered (do this once, before bidding)</h2>
        <p>
          You can browse and track opportunities here with zero setup. But to <strong>win</strong> a
          federal contract you must be registered in SAM.gov, and that has a few prerequisites that
          must happen <em>in order</em>:
        </p>
        <ol className="guide-steps">
          <li>
            <strong>Form your LLC.</strong> Your state has to approve the filing — you need the exact
            legal name and formation docs for the next steps. (If you just filed, you're waiting on
            this.)
          </li>
          <li>
            <strong>Get an EIN from the IRS.</strong> Free and instant online once the LLC exists.{' '}
            <a href="https://www.irs.gov/businesses/small-businesses-self-employed/apply-for-an-employer-identification-number-ein-online" target="_blank" rel="noreferrer">
              irs.gov → Apply for an EIN
            </a>{' '}
            (~5 minutes).
          </li>
          <li>
            <strong>Get a UEI and register in SAM.gov.</strong> Your Unique Entity ID is issued
            through SAM.gov when you register the business.{' '}
            <a href="https://sam.gov/content/entity-registration" target="_blank" rel="noreferrer">
              sam.gov → Entity registration
            </a>
            . <strong>Budget a few days to ~2 weeks</strong> — the entity-validation step can be slow.
          </li>
          <li>
            <strong>Wait for "Active."</strong> Once SAM shows your registration Active, you can
            submit offers. Most solicitations (FAR 52.204-7) require you to be registered{' '}
            <em>when you submit</em>, and you must be registered before any award.
          </li>
        </ol>
      </section>

      <section>
        <h2>2. What you can do right now (while SAM processes)</h2>
        <ul className="guide-list">
          <li>
            <strong>Respond to Sources Sought / RFIs.</strong> These are market research, not bids —
            no SAM registration needed. You email a short <em>capability statement</em> to the
            contracting officer to get on the agency's radar, which can even prompt a small-business
            set-aside. In the Opportunities filters, add the "Sources Sought" notice type to find them.
          </li>
          <li>
            <strong>Build your pipeline.</strong> Use the fit + ease ratings to shortlist a handful of
            realistic targets, read their SOWs, and mark them <em>Interested</em> so you're ready to
            move the day SAM goes active.
          </li>
          <li>
            <strong>Draft a reusable capability statement.</strong> One page: who you are, what you
            build, past work, your UEI/EIN (once you have them), and contact info.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. How to bid an opportunity</h2>
        <p>Each opportunity's detail page has a saved checklist that mirrors these steps:</p>
        <ol className="guide-steps">
          <li>Open the official posting and read the full description + every attachment (the SOW/PWS, evaluation criteria, and any forms).</li>
          <li>Confirm the response deadline is doable and note the Q&A cutoff.</li>
          <li>Confirm your SAM.gov registration is Active.</li>
          <li>
            Find the submission method — it varies: many want an email to the contracting officer,
            some use SAM.gov, some use an agency portal. The attachments and the posting say which.
          </li>
          <li>Ask the contracting officer any questions before the cutoff (a smart question also signals you're real).</li>
          <li>
            Prepare your response to exactly what they ask for — usually a quote/price plus a short
            technical approach or capability statement. Follow their format and page limits precisely.
          </li>
          <li>Submit before the deadline, keep your confirmation, and mark it <em>Applied</em> in the pipeline.</li>
        </ol>
        <p className="hint">
          Start with small, simplified buys (high ease rating, "Combined Synopsis/Solicitation"
          type). They're the most winnable first contracts and the submission is usually a simple
          email quote.
        </p>
      </section>
    </article>
  )
}
