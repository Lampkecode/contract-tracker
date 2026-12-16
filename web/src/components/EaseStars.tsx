// 1–5 build-ease rating (5 = easiest), shown as filled/empty stars.
export function EaseStars({ ease, reasons }: { ease: number; reasons?: string[] }) {
  const level = ease >= 4 ? 'easy' : ease >= 3 ? 'mid' : 'hard'
  const tip = `Build ease ${ease}/5${reasons && reasons.length ? ` — ${reasons.join(', ')}` : ''}`
  return (
    <span className={`ease ease-${level}`} title={tip}>
      <span className="ease-stars" aria-hidden>
        {'★'.repeat(ease)}
        {'☆'.repeat(5 - ease)}
      </span>
      <span className="ease-label">Ease {ease}/5</span>
    </span>
  )
}
