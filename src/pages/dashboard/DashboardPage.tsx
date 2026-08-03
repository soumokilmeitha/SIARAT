import { FileText, CheckSquare, Clock, AlertTriangle, Activity, TrendingUp, Users, CalendarDays, ListChecks, CircleCheck, Building2 } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatCard } from '@/components/shared/StatCard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingState } from '@/components/shared/LoadingState'
import { ErrorState } from '@/components/shared/ErrorState'
import { BarChart } from '@/components/charts/BarChart'
import { LineChart } from '@/components/charts/LineChart'
import { PieChart } from '@/components/charts/PieChart'
import { ProgressBar } from '@/components/shared/ProgressBar'
import { StatusBadge } from '@/components/shared/StatusBadge'
import {
  useDashboardStats,
  useDashboardProgressUnit,
  useDashboardProgressPIC,
  useDashboardProgressBulanan,
  useDashboardTopDeadline,
  useDashboardTerlambat,
  useAktivitasTerbaru,
} from '@/hooks/queries/useDashboard'
import { cn, formatDate, getDaysRemaining, getStatusColor } from '@/lib/utils'
import { STATUS_TINDAK_LANJUT } from '@/config/constants'
import { useAuthStore } from '@/stores/authStore'
import { SEO } from '@/components/shared/SEO'

const PIE_COLORS = ['#6366f1', '#22C55E', '#F59E0B', '#EF4444', '#06B6D4', '#8B5CF6', '#EC4899', '#F97316', '#14B8A6', '#84CC16']

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user)
  const { data: stats, isLoading: statsLoading, error: statsError, refetch: refetchStats } = useDashboardStats()
  const { data: unitProgress } = useDashboardProgressUnit()
  const { data: picProgress } = useDashboardProgressPIC()
  const { data: bulanan } = useDashboardProgressBulanan()
  const { data: topDeadline } = useDashboardTopDeadline()
  const { data: terlambat } = useDashboardTerlambat()
  const { data: aktivitas } = useAktivitasTerbaru()

  if (statsLoading) return <LoadingState type="card" count={4} />
  if (statsError) return <ErrorState onRetry={refetchStats} />

  const statusData = stats?.status_counts
    ? Object.entries(stats.status_counts)
        .filter(([_, v]) => v > 0)
        .map(([name, value]) => ({
          name,
          value: value as number,
          color: getStatusColor(name),
        }))
    : []

  return (
    <div className="space-y-6">
      <SEO title="Dashboard" />
      <PageHeader title="Dashboard" description="Overview sistem informasi administrasi rapat" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Rapat" value={stats?.total_rapat || 0} icon={FileText} gradient="blue" />
        <StatCard title="Total Tindak Lanjut" value={stats?.total_tindak_lanjut || 0} icon={CheckSquare} gradient="green" />
        <StatCard title="Sedang Berjalan" value={stats?.status_counts?.[STATUS_TINDAK_LANJUT.BERJALAN] || 0} icon={Activity} gradient="yellow" />
        <StatCard title="Terlambat" value={stats?.terlambat || 0} icon={AlertTriangle} gradient="red" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Rapat Bulan Ini" value={stats?.rapat_bulan_ini || 0} icon={CalendarDays} gradient="indigo" />
        <StatCard title="Total Rekomendasi" value={stats?.rekomendasi || 0} icon={ListChecks} gradient="purple" />
        <StatCard title="Belum Ditindaklanjuti" value={stats?.belum_ditindaklanjuti || 0} icon={Clock} gradient="yellow" />
        <StatCard title="Selesai" value={stats?.status_counts?.[STATUS_TINDAK_LANJUT.SELESAI] || 0} icon={CircleCheck} gradient="green" />
      </div>

      <div className="grid gap-6 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Progress Bulanan</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            {bulanan && bulanan.length > 0 ? (
              <LineChart
                data={bulanan?.map((b) => ({ name: b.bulan, value: b.selesai, value2: b.total })) || []}
                lines={[
                  { dataKey: 'value', color: '#22C55E', name: 'Selesai' },
                  { dataKey: 'value2', color: '#6366f1', name: 'Total' },
                ]}
                height={280}
              />
            ) : (
              <p className="text-sm text-muted-foreground text-center py-12">Belum ada data</p>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Status Tindak Lanjut</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            {statusData.length > 0 ? (
              <PieChart data={statusData} height={280} />
            ) : (
              <p className="text-sm text-muted-foreground text-center py-12">Belum ada data</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Distribusi Tindak Lanjut per OPD</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            {unitProgress && unitProgress.length > 0 ? (
              <PieChart
                data={unitProgress.map((u, idx) => ({
                  name: u.nama,
                  value: u.total,
                  color: PIE_COLORS[idx % PIE_COLORS.length],
                }))}
                height={280}
              />
            ) : (
              <p className="text-sm text-muted-foreground text-center py-12">Belum ada data</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Rekap per OPD</CardTitle>
          </CardHeader>
          <CardContent>
            {unitProgress && unitProgress.length > 0 ? (
              <div className="space-y-4">
                {unitProgress
                  .slice()
                  .sort((a, b) => b.total - a.total)
                  .map((u) => (
                    <div key={u.nama} className="flex items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="truncate text-sm font-medium">{u.nama}</p>
                          <span className="text-sm font-semibold text-muted-foreground ml-3">
                            {u.total} <span className="text-xs font-normal">tindak lanjut</span>
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-3">
                          <ProgressBar value={u.progress} size="sm" showLabel={false} className="flex-1" />
                          <span className="text-xs text-muted-foreground whitespace-nowrap">
                            {u.selesai} selesai
                          </span>
                        </div>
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

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Progress per Unit Kerja</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            {unitProgress && unitProgress.length > 0 ? (
              <BarChart
                data={unitProgress.map((u) => ({ name: u.nama, value: u.progress }))}
                bars={[{ dataKey: 'value', color: '#6366f1', name: 'Progress (%)' }]}
                height={250}
              />
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">Belum ada data</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Ranking PIC</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            {picProgress && picProgress.length > 0 ? (
              <div className="space-y-4">
                {picProgress
                  .sort((a, b) => b.progress - a.progress)
                  .slice(0, 5)
                  .map((pic, idx) => (
                    <div key={pic.nama} className="flex items-center gap-3">
                      <div className={cn(
                        'flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold',
                        idx === 0 ? 'bg-amber-500/20 text-amber-600' :
                        idx === 1 ? 'bg-slate-400/20 text-slate-500' :
                        idx === 2 ? 'bg-orange-500/20 text-orange-600' :
                        'bg-muted text-muted-foreground'
                      )}>
                        {idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{pic.nama}</p>
                        <ProgressBar value={pic.progress} size="sm" showLabel={false} />
                      </div>
                      <span className="text-sm font-semibold text-muted-foreground min-w-[3ch] text-right">{pic.progress}%</span>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">Belum ada data</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top Deadline Mendekat</CardTitle>
          </CardHeader>
          <CardContent>
            {topDeadline && topDeadline.length > 0 ? (
              <div className="space-y-3">
                {topDeadline.map((item: any) => {
                  const days = getDaysRemaining(item.deadline)
                  return (
                    <div key={item.id} className="flex items-center justify-between rounded-xl border p-3 transition-colors hover:bg-muted/50">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.judul}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {item.pic?.nama} &middot; {formatDate(item.deadline)}
                        </p>
                      </div>
                      <div className={cn(
                        'ml-3 rounded-full px-2.5 py-1 text-xs font-bold',
                        days <= 1 ? 'bg-red-500/10 text-red-600' :
                        days <= 3 ? 'bg-amber-500/10 text-amber-600' :
                        'bg-emerald-500/10 text-emerald-600'
                      )}>
                        H-{days}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">Tidak ada deadline mendekat</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Terlambat</CardTitle>
          </CardHeader>
          <CardContent>
            {terlambat && terlambat.length > 0 ? (
              <div className="space-y-3">
                {terlambat.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between rounded-xl border p-3 transition-colors hover:bg-muted/50">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.judul}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {item.pic?.nama} &middot; Deadline: {formatDate(item.deadline)}
                      </p>
                    </div>
                    <StatusBadge label={item.status?.nama || '-'} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">Tidak ada yang terlambat</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Aktivitas Terbaru</CardTitle>
        </CardHeader>
        <CardContent>
          {aktivitas && aktivitas.length > 0 ? (
            <div className="space-y-0 divide-y">
              {aktivitas.map((item: any, idx: number) => (
                <div key={item.id} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                  <div className={cn(
                    'mt-1.5 flex h-2.5 w-2.5 shrink-0 rounded-full',
                    idx === 0 ? 'bg-primary animate-pulse' : 'bg-primary/40'
                  )} />
                  <div className="flex-1">
                    <p className="text-sm">
                      <span className="font-semibold">{item.user?.nama}</span>{' '}
                      <span className="text-muted-foreground">{item.keterangan}</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">{formatDate(item.created_at, 'full')}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">Belum ada aktivitas</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
