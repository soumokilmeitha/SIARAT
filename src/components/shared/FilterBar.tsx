import { X } from 'lucide-react'

interface FilterOption {
  key: string
  label: string
  value: string
}

interface FilterBarProps {
  filters: FilterOption[]
  onRemove: (key: string) => void
  onClear: () => void
}

export function FilterBar({ filters, onRemove, onClear }: FilterBarProps) {
  if (filters.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted-foreground">Filter:</span>
      {filters.map((filter) => (
        <span
          key={filter.key}
          className="inline-flex items-center gap-1 rounded-md border bg-secondary px-2.5 py-1 text-xs font-medium"
        >
          {filter.label}: {filter.value}
          <button onClick={() => onRemove(filter.key)} className="hover:text-foreground" aria-label={`Hapus filter ${filter.label}`}>
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <button
        className="text-xs text-muted-foreground hover:text-foreground underline"
        onClick={onClear}
      >
        Hapus semua
      </button>
    </div>
  )
}
