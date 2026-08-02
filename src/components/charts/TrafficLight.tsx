import { cn } from '@/lib/utils'

interface TrafficLightProps {
  hijau: number
  kuning: number
  merah: number
}

export function TrafficLight({ hijau, kuning, merah }: TrafficLightProps) {
  const total = hijau + kuning + merah
  const hijauPct = total > 0 ? (hijau / total) * 100 : 0
  const kuningPct = total > 0 ? (kuning / total) * 100 : 0
  const merahPct = total > 0 ? (merah / total) * 100 : 0

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="flex gap-2">
          <div className="flex items-center gap-1">
            <div className="h-3 w-3 rounded-full bg-green-500" />
            <span className="text-xs font-medium">{hijau}</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-3 w-3 rounded-full bg-yellow-500" />
            <span className="text-xs font-medium">{kuning}</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-3 w-3 rounded-full bg-red-500" />
            <span className="text-xs font-medium">{merah}</span>
          </div>
        </div>
      </div>

      <div className="flex h-4 w-full overflow-hidden rounded-full">
        <div
          className="bg-green-500 transition-all duration-500"
          style={{ width: `${hijauPct}%` }}
        />
        <div
          className="bg-yellow-500 transition-all duration-500"
          style={{ width: `${kuningPct}%` }}
        />
        <div
          className="bg-red-500 transition-all duration-500"
          style={{ width: `${merahPct}%` }}
        />
      </div>

      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Hijau: {hijauPct.toFixed(0)}%</span>
        <span>Kuning: {kuningPct.toFixed(0)}%</span>
        <span>Merah: {merahPct.toFixed(0)}%</span>
      </div>
    </div>
  )
}
