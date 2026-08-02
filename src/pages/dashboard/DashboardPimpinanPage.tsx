import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatCard } from '@/components/shared/StatCard'
import { TrafficLight } from '@/components/charts/TrafficLight'
import { BarChart } from '@/components/charts/BarChart'
import { LoadingState } from '@/components/shared/LoadingState'
import { ErrorState } from '@/components/shared/ErrorState'
import { ProgressBar } from '@/components/shared/ProgressBar'
import {
  useDashboardStats,
  useDashboardProgressUnit,
  useDashboardProgressPIC,
} from '@/hooks/queries/useDashboard'
import { FileText, CheckSquare, TrendingUp, Clock } from 'lucide-react'
import { STATUS_TINDAK_LANJUT } from '@/config/constants'
import { SEO } from '@/components/shared/SEO'

export default function DashboardPimpinanPage() {
  const { data: stats, isLoading, error, refetch } = useDashboardStats()
  const { data: unitProgress } = useDashboardProgressUnit()
  const { data: picProgress } = useDashboardProgressPIC()

  if (isLoading) return <LoadingState type="card" count={4} />
  if (error) return <ErrorState onRetry={refetch} />

  const total = (stats?.status_counts?.[STATUS_TINDAK_LANJUT.SELESAI] || 0) +
    (stats?.status_counts?.[STATUS_TINDAK_LANJUT.BERJALAN] || 0) +
    (stats?.status_counts?.[STATUS_TINDAK_LANJUT.BELUM_MULAI] || 0) +
    (stats?.status_counts?.[STATUS_TINDAK_LANJUT.PENDING] || 0) +
    (stats?.status_counts?.[STATUS_TINDAK_LANJUT.VERIFIKASI] || 0) +
    (stats?.status_counts?.[STATUS_TINDAK_LANJUT.REVISI] || 0)

  const hijau = stats?.status_counts?.[STATUS_TINDAK_LANJUT.SELESAI] || 0
  const kuning = (stats?.status_counts?.[STATUS_TINDAK_LANJUT.BERJALAN] || 0) + (stats?.status_counts?.[STATUS_TINDAK_LANJUT.VERIFIKASI] || 0)
  const merah = stats?.terlambat || 0

  const persentase = total > 0 ? Math.round((hijau / total) * 100) : 0

  return (
    <div className="space-y-6">
      <SEO title="Dashboard Pimpinan" />
      <PageHeader
        title="Dashboard Pimpinan"
        description="Traffic light monitoring tindak lanjut rapat"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Tindak Lanjut" value={total} icon={CheckSquare} />
        <StatCard title={STATUS_TINDAK_LANJUT.SELESAI} value={hijau} icon={TrendingUp} gradient="green" />
        <StatCard title="Progress" value={`${persentase}%`} icon={Clock} gradient="blue" />
        <StatCard title="Terlambat" value={merah} icon={FileText} gradient="red" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Traffic Light Monitoring</CardTitle>
          </CardHeader>
          <CardContent>
            <TrafficLight hijau={hijau} kuning={kuning} merah={merah} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Persentase Penyelesaian</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
      <SEO title="Dashboard Pimpinan" />
              <div>
                <p className="text-sm font-medium mb-1">Keseluruhan</p>
                <ProgressBar value={persentase} size="lg" />
              </div>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-green-500">{hijau}</p>
                  <p className="text-xs text-muted-foreground">Selesai</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-yellow-500">{kuning}</p>
                  <p className="text-xs text-muted-foreground">Berjalan</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-red-500">{merah}</p>
                  <p className="text-xs text-muted-foreground">Terlambat</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ranking Unit Kerja</CardTitle>
          </CardHeader>
          <CardContent>
            {unitProgress && unitProgress.length > 0 ? (
              <div className="space-y-4">
                {unitProgress
                  .sort((a, b) => b.progress - a.progress)
                  .map((unit, idx) => (
                    <div key={unit.nama} className="flex items-center gap-3">
                      <span className="w-6 text-sm font-bold text-muted-foreground">{idx + 1}</span>
                      <div className="flex-1">
                        <div className="flex justify-between mb-1">
                          <span className="text-sm font-medium">{unit.nama}</span>
                          <span className="text-sm text-muted-foreground">{unit.progress}%</span>
                        </div>
                        <ProgressBar value={unit.progress} size="sm" showLabel={false} />
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">Belum ada data</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ranking PIC</CardTitle>
          </CardHeader>
          <CardContent>
            {picProgress && picProgress.length > 0 ? (
              <div className="space-y-4">
                {picProgress
                  .sort((a, b) => b.progress - a.progress)
                  .slice(0, 10)
                  .map((pic, idx) => (
                    <div key={pic.nama} className="flex items-center gap-3">
                      <span className="w-6 text-sm font-bold text-muted-foreground">{idx + 1}</span>
                      <div className="flex-1">
                        <div className="flex justify-between mb-1">
                          <span className="text-sm font-medium">{pic.nama}</span>
                          <span className="text-sm text-muted-foreground">{pic.progress}% ({pic.total} tugas)</span>
                        </div>
                        <ProgressBar value={pic.progress} size="sm" showLabel={false} />
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">Belum ada data</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
