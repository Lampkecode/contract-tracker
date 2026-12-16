import type { OpportunityFull } from '../types'

// SAM.gov has no programmatic bidding. This block surfaces the official path to respond:
// the deep link, the contacts, and a clear flag that you'll need an active entity registration.
export function HowToRespond({ o }: { o: OpportunityFull }) {
  const contacts = o.pointOfContact ?? []
  return (
    <section className="how-to-respond">
      <h2>How to respond</h2>
      {!o.biddable && o.blockers.length > 0 && (
        <p className="reg-flag blocker-line">
          ⚠ This is set aside for {o.blockers.join(', ').replace(/^Requires /, '')} firms — you can’t
          bid on it without that certification. Listed here for reference only.
        </p>
      )}
      <p className="reg-flag">
        ⚠️ Submitting a bid happens on SAM.gov, not here. Most awards require an{' '}
        <strong>active SAM.gov entity registration</strong> (UEI) — start or check yours at{' '}
        <a href="https://sam.gov/content/entity-registration" target="_blank" rel="noreferrer">
          sam.gov entity registration
        </a>
        . This app tracks your progress; it never submits anything for you.
      </p>

      <div className="respond-actions">
        {o.uiLink && (
          <a className="btn btn-primary" href={o.uiLink} target="_blank" rel="noreferrer">
            Open official posting on SAM.gov →
          </a>
        )}
        {o.additionalInfoLink && (
          <a className="btn" href={o.additionalInfoLink} target="_blank" rel="noreferrer">
            Additional info link
          </a>
        )}
      </div>

      {contacts.length > 0 && (
        <div className="contacts">
          <h3>Contacts</h3>
          <ul>
            {contacts.map((c, i) => (
              <li key={i}>
                <strong>{c.fullName || c.type || 'Contact'}</strong>
                {c.type && c.fullName ? ` (${c.type})` : ''}
                {c.email && (
                  <>
                    {' — '}
                    <a href={`mailto:${c.email}`}>{c.email}</a>
                  </>
                )}
                {c.phone && <> · {c.phone}</>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {o.resourceLinks && o.resourceLinks.length > 0 && (
        <div className="attachments">
          <h3>Attachments &amp; resources</h3>
          <ul>
            {o.resourceLinks.map((r, i) => (
              <li key={i}>
                <a href={r} target="_blank" rel="noreferrer">
                  {r}
                </a>
              </li>
            ))}
          </ul>
          <p className="hint">Attachment links may require the same API key to download.</p>
        </div>
      )}
    </section>
  )
}
