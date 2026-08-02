import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingState } from '@/components/shared/LoadingState'
import { ErrorState } from '@/components/shared/ErrorState'
import { usePrioritas, useStatus } from '@/hooks/queries/useMasterData'
import { SEO } from '@/components/shared/SEO'

export default function PrioritasStatusPage() {
  const { data: prioritas, isLoading: loading1, error: error1, refetch: refetch1 } = usePrioritas()
  const { data: status, isLoading: loading2, error: error2, refetch: refetch2 } = useStatus()

  if (loading1 || loading2) return <LoadingState type="table" count={3} />
  if (error1 || error2) return <ErrorState onRetry={() => { refetch1(); refetch2() }} />

  return (
    <div className="space-y-6">
      <SEO title="Prioritas & Status" />
      <PageHeader title="Prioritas & Status" description="Daftar prioritas dan status yang tersedia" />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Prioritas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {!prioritas?.length ? (
                <p className="py-8 text-center text-sm text-muted-foreground">Belum ada data prioritas</p>
              ) : (prioritas || []).map((p: any) => (
                <div key={p.id} className="flex items-center justify-between rounded-md border p-3">
                  <div className="flex items-center gap-3">
                    <div className="h-4 w-4 rounded-full" style={{ backgroundColor: p.warna }} />
                    <span className="text-sm font-medium">{p.nama}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">Urutan: {p.urutan}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {!status?.length ? (
                <p className="py-8 text-center text-sm text-muted-foreground">Belum ada data status</p>
              ) : (status || []).map((s: any) => (
                <div key={s.id} className="flex items-center justify-between rounded-md border p-3">
                  <div className="flex items-center gap-3">
                    <div className="h-4 w-4 rounded-full" style={{ backgroundColor: s.warna }} />
                    <span className="text-sm font-medium">{s.nama}</span>
                  </div>
                  <span className="text-xs text-muted-foreground capitalize">{s.kategori}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
