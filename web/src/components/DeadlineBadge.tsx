import { deadlineInfo } from '../util'

export function DeadlineBadge({ deadline }: { deadline: string | null | undefined }) {
  const info = deadlineInfo(deadline)
  return <span className={`badge deadline-${info.level}`}>{info.text}</span>
}
