import { cn } from '@/lib/utils'

interface PageHeaderProps {
  title: string
  description?: string | React.ReactNode
  action?: React.ReactNode
  className?: string
}

export function PageHeader({ title, description, action, className }: PageHeaderProps) {
  return (
    <div className={cn('flex items-center justify-between mb-6', className)}>
      <div className="relative pl-4">
        <div className="absolute left-0 top-1 bottom-1 w-1 rounded-full bg-gradient-to-b from-primary to-primary/50" />
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
        )}
      </div>
      {action && <div className="flex items-center gap-2">{action}</div>}
    </div>
  )
}
