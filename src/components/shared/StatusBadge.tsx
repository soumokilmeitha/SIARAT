import { getStatusColor, getPriorityColor } from '@/lib/utils'

interface StatusBadgeProps {
  label: string
  warna?: string
  variant?: 'status' | 'priority'
}

export function StatusBadge({ label, warna, variant = 'status' }: StatusBadgeProps) {
  const color = warna || (variant === 'priority' ? getPriorityColor(label) : getStatusColor(label))
  return (
    <span
      className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
      style={{
        backgroundColor: `${color}20`,
        color: color,
        border: `1px solid ${color}40`,
      }}
    >
      {label}
    </span>
  )
}
