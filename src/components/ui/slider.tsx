import * as React from 'react'
import { cn } from '@/lib/utils'

interface SliderProps {
  value: number[]
  min?: number
  max?: number
  step?: number
  className?: string
  onValueChange: (value: number[]) => void
}

export function Slider({ value, min = 0, max = 100, step = 1, className, onValueChange }: SliderProps) {
  const trackRef = React.useRef<HTMLDivElement>(null)

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    const updateValue = (clientX: number) => {
      if (!trackRef.current) return
      const rect = trackRef.current.getBoundingClientRect()
      const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
      const val = min + pct * (max - min)
      const stepped = Math.round(val / step) * step
      onValueChange([Math.max(min, Math.min(max, stepped))])
    }

    updateValue(e.clientX)

    const handleMouseMove = (e: MouseEvent) => updateValue(e.clientX)
    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  const pct = ((value[0] - min) / (max - min)) * 100

  return (
    <div
      ref={trackRef}
      className={cn('relative h-2 w-full cursor-pointer rounded-full bg-secondary', className)}
      onMouseDown={handleMouseDown}
    >
      <div
        className="absolute h-full rounded-full bg-primary"
        style={{ width: `${pct}%` }}
      />
      <div
        className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-background shadow-sm transition-all hover:scale-110 active:scale-95"
        style={{ left: `${pct}%` }}
      />
    </div>
  )
}
