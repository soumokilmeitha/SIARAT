import { cn } from '@/lib/utils'

interface ProgressBarProps {
  value: number
  className?: string
  showLabel?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export function ProgressBar({ value, className, showLabel = true, size = 'md' }: ProgressBarProps) {
  const getColor = (val: number) => {
    if (val >= 100) return 'bg-green-500'
    if (val >= 75) return 'bg-blue-500'
    if (val >= 50) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className={cn('flex-1 rounded-full bg-secondary', size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2')}>
        <div
          className={cn('rounded-full transition-all duration-300', getColor(value))}
          style={{ width: `${Math.min(value, 100)}%`, height: '100%' }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-muted-foreground min-w-[3ch] text-right">
          {value}%
        </span>
      )}
    </div>
  )
}
