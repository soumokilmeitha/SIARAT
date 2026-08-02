import { StatusBadge } from './StatusBadge'

interface PriorityBadgeProps {
  priority: string
  warna?: string
}

export function PriorityBadge({ priority, warna }: PriorityBadgeProps) {
  return <StatusBadge label={priority} warna={warna} variant="priority" />
}
