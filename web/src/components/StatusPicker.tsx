import type { PipelineStatus } from '../types'
import { STATUS_LABEL } from '../util'

const STATUSES: PipelineStatus[] = ['interested', 'pursuing', 'applied', 'passed']

export function StatusPicker({
  value,
  onChange,
}: {
  value: PipelineStatus | null
  onChange: (s: PipelineStatus | '') => void
}) {
  return (
    <select
      className="status-picker"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value as PipelineStatus | '')}
    >
      <option value="">Not tracked</option>
      {STATUSES.map((s) => (
        <option key={s} value={s}>
          {STATUS_LABEL[s]}
        </option>
      ))}
    </select>
  )
}
