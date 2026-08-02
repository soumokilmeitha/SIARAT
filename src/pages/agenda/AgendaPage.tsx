import { useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingState } from '@/components/shared/LoadingState'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorState } from '@/components/shared/ErrorState'
import { useRapat } from '@/hooks/queries/useRapat'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/config/routes'
import { formatDate } from '@/lib/utils'
import { SEO } from '@/components/shared/SEO'

export default function AgendaPage() {
  const navigate = useNavigate()
  const { data, isLoading, error, refetch } = useRapat({ limit: 20 })

  if (isLoading) return <LoadingState type="table" />
  if (error) return <ErrorState onRetry={refetch} />

  return (
    <div className="space-y-6">
      <SEO title="Agenda" />
      <PageHeader title="Agenda" description="Lihat agenda dari seluruh rapat" />

      {!data?.data || data.data.length === 0 ? (
        <EmptyState title="Belum ada agenda" description="Agenda akan muncul setelah rapat dibuat" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.data.map((rapat: any) => (
            <Card key={rapat.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(ROUTES.RAPAT_DETAIL(rapat.id))}>
              <CardHeader>
                <CardTitle className="text-sm">{rapat.judul}</CardTitle>
                <p className="text-xs text-muted-foreground">
                  {formatDate(rapat.tanggal)} • {rapat.tempat}
                </p>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  {rapat.nomor_rapat}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
