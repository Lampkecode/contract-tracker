import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'

// Generic steps that apply to most solicitations. Submission method varies by notice,
// so the checklist points you at the right action rather than assuming one path.
const STEPS: { key: string; label: string }[] = [
  { key: 'sow', label: 'Read the full description + every attachment' },
  { key: 'deadline', label: 'Confirm you can hit the response deadline' },
  { key: 'sam', label: 'Confirm your SAM.gov registration is Active' },
  { key: 'method', label: 'Find how to submit (email the CO, SAM, or an agency portal)' },
  { key: 'questions', label: 'Ask the contracting officer any questions before the Q&A cutoff' },
  { key: 'prepare', label: 'Prepare your response (capability statement / quote / proposal)' },
  { key: 'submit', label: 'Submit before the deadline — then mark it Applied above' },
]

export function Checklist({ noticeId }: { noticeId: string }) {
  const [done, setDone] = useState<string[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    api
      .getChecklist(noticeId)
      .then((r) => setDone(r.done))
      .finally(() => setLoaded(true))
  }, [noticeId])

  const toggle = (key: string, on: boolean) => {
    const next = on ? [...new Set([...done, key])] : done.filter((k) => k !== key)
    setDone(next)
    void api.setChecklist(noticeId, next).catch(() => {})
  }

  const count = done.length
  const pct = Math.round((count / STEPS.length) * 100)

  return (
    <section className="checklist">
      <div className="checklist-head">
        <h2>Bid checklist</h2>
        <span className="muted small">
          {count}/{STEPS.length} done
        </span>
      </div>
      <div className="checklist-bar">
        <div className="checklist-bar-fill" style={{ width: `${pct}%` }} />
      </div>
      <ul className="checklist-steps">
        {STEPS.map((s) => {
          const checked = done.includes(s.key)
          return (
            <li key={s.key} className={checked ? 'step done' : 'step'}>
              <label>
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={!loaded}
                  onChange={(e) => toggle(s.key, e.target.checked)}
                />
                <span>{s.label}</span>
              </label>
            </li>
          )
        })}
      </ul>
      <p className="hint">
        New to this? See the <Link to="/guide">Getting started guide</Link> for the LLC → SAM.gov
        steps and how bidding works.
      </p>
    </section>
  )
}
