import * as React from 'react'
import { Check, ChevronDown, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface MultiSelectOption {
  value: string
  label: string
}

interface MultiSelectProps {
  id?: string
  options: MultiSelectOption[]
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
  error?: string
}

export function MultiSelect({ id, options, value, onChange, placeholder, error }: MultiSelectProps) {
  const [open, setOpen] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const toggle = (v: string) => {
    onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v])
  }

  const selected = options.filter((o) => value.includes(o.value))

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        id={id}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'flex min-h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-background px-3 py-1.5 text-left text-sm shadow-sm transition-colors hover:bg-accent',
          error && 'border-destructive'
        )}
      >
        <div className="flex flex-wrap gap-1">
          {selected.length > 0 ? (
            selected.map((s) => (
              <span
                key={s.value}
                className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-xs font-medium"
              >
                {s.label}
                <span
                  role="button"
                  tabIndex={-1}
                  className="cursor-pointer rounded-sm hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation()
                    toggle(s.value)
                  }}
                >
                  <X className="h-3 w-3" />
                </span>
              </span>
            ))
          ) : (
            <span className="text-muted-foreground">{placeholder || 'Pilih'}</span>
          )}
        </div>
        <ChevronDown className={cn('h-4 w-4 shrink-0 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border border-input bg-popover p-1 shadow-md">
          {options.length === 0 && (
            <p className="px-2 py-1.5 text-sm text-muted-foreground">Tidak ada data</p>
          )}
          {options.map((o) => {
            const checked = value.includes(o.value)
            return (
              <label
                key={o.value}
                className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent"
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-input accent-primary"
                  checked={checked}
                  onChange={() => toggle(o.value)}
                />
                <span className="flex-1">{o.label}</span>
                {checked && <Check className="h-4 w-4 text-primary" />}
              </label>
            )
          })}
        </div>
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
