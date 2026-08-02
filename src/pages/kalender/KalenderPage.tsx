import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card } from '@/components/ui/card'
import { LoadingState } from '@/components/shared/LoadingState'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorState } from '@/components/shared/ErrorState'
import { useRapat } from '@/hooks/queries/useRapat'
import { ROUTES } from '@/config/routes'
import { formatDate } from '@/lib/utils'
import { SEO } from '@/components/shared/SEO'

export default function KalenderPage() {
  const navigate = useNavigate()
  const { data, isLoading, error, refetch } = useRapat({ limit: 100 })
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth())
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  if (isLoading) return <LoadingState type="card" />
  if (error) return <ErrorState onRetry={refetch} />

  const rapatByDate: Record<string, any[]> = {}
  data?.data?.forEach((rapat: any) => {
    const date = rapat.tanggal
    if (!rapatByDate[date]) rapatByDate[date] = []
    rapatByDate[date].push(rapat)
  })

  const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate()
  const firstDay = new Date(selectedYear, selectedMonth, 1).getDay()
  const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

  const prevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11)
      setSelectedYear(selectedYear - 1)
    } else {
      setSelectedMonth(selectedMonth - 1)
    }
  }

  const nextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0)
      setSelectedYear(selectedYear + 1)
    } else {
      setSelectedMonth(selectedMonth + 1)
    }
  }

  const todayStr = new Date().toISOString().split('T')[0]

  return (
    <div className="space-y-6">
      <SEO title="Kalender" />
      <PageHeader title="Kalender" description="Jadwal rapat dalam tampilan kalender" />

      <Card className="p-4">
        <div className="flex items-center justify-between mb-4">
          <button
            className="px-3 py-1 text-sm border rounded-md hover:bg-accent"
            onClick={prevMonth}
          >
            &larr;
          </button>
          <h2 className="text-lg font-semibold">
            {monthNames[selectedMonth]} {selectedYear}
          </h2>
          <button
            className="px-3 py-1 text-sm border rounded-md hover:bg-accent"
            onClick={nextMonth}
          >
            &rarr;
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1">
          {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((day) => (
            <div key={day} className="p-2 text-center text-xs font-medium text-muted-foreground">
              {day}
            </div>
          ))}

          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} className="min-h-[80px] p-1" />
          ))}

          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1
            const dateStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            const dayRapat = rapatByDate[dateStr] || []
            const isToday = dateStr === todayStr

            return (
              <div
                key={day}
                className={`min-h-[80px] rounded-md border p-1 transition-colors ${
                  isToday ? 'border-primary bg-primary/5' : 'hover:bg-accent'
                }`}
              >
                <p className={`text-xs font-medium mb-1 ${isToday ? 'text-primary' : ''}`}>
                  {day}
                </p>
                <div className="space-y-0.5">
                  {dayRapat.slice(0, 2).map((r: any) => (
                    <button
                      key={r.id}
                      className="w-full truncate rounded bg-primary/10 px-1 py-0.5 text-[10px] text-primary hover:bg-primary/20 text-left"
                      onClick={() => navigate(ROUTES.RAPAT_DETAIL(r.id))}
                    >
                      {r.judul}
                    </button>
                  ))}
                  {dayRapat.length > 2 && (
                    <p className="text-[10px] text-muted-foreground">+{dayRapat.length - 2} lainnya</p>
                  )}
                </div>
              </div>
            )
          })}
      </div>

          {(!data?.data || data.data.length === 0) && (
            <EmptyState title="Belum ada rapat" description="Tidak ada rapat yang tercatat" />
          )}
        </Card>
    </div>
  )
}
