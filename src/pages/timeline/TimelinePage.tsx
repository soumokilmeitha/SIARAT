import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingState } from '@/components/shared/LoadingState'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorState } from '@/components/shared/ErrorState'
import { useGlobalTimeline } from '@/hooks/queries/useTindakLanjut'
import { formatDate } from '@/lib/utils'
import { SEO } from '@/components/shared/SEO'

export default function TimelinePage() {
  const { data: timeline, isLoading, error, refetch } = useGlobalTimeline()

  if (isLoading) return <LoadingState type="table" count={3} />
  if (error) return <ErrorState onRetry={refetch} />

  return (
    <div className="space-y-6">
      <SEO title="Timeline" />
      <PageHeader title="Timeline" description="Seluruh aktivitas sistem secara real-time" />

      <Card>
        <CardHeader>
          <CardTitle>Aktivitas Terbaru</CardTitle>
        </CardHeader>
        <CardContent>
          {!timeline || timeline.length === 0 ? (
            <EmptyState title="Belum ada aktivitas" description="Aktivitas akan muncul saat ada perubahan data" />
          ) : (
            <div className="space-y-4">
              {timeline.map((item: any) => (
                <div key={item.id} className="relative pl-6 pb-4 border-l last:border-l-0">
                  <div className="absolute left-0 top-1 flex h-3 w-3 -translate-x-1.5 rounded-full border-2 border-primary bg-background" />
                  <div>
                    <p className="text-sm">
                      <span className="font-medium">{item.user?.nama}</span>{' '}
                      <span className="text-muted-foreground">{item.keterangan}</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatDate(item.created_at, 'full')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
