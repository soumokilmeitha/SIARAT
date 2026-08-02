import { useState } from 'react'
import { PageHeader } from '@/components/shared/PageHeader'
import { SearchInput } from '@/components/shared/SearchInput'
import { Card, CardContent } from '@/components/ui/card'
import { LoadingState } from '@/components/shared/LoadingState'
import { EmptyState } from '@/components/shared/EmptyState'
import { ErrorState } from '@/components/shared/ErrorState'
import { Button } from '@/components/ui/button'
import { FileText, Download } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { formatDate } from '@/lib/utils'
import { useDebounce } from '@/hooks/useDebounce'
import { rapatService } from '@/services/rapat'
import { tindakLanjutService } from '@/services/tindak-lanjut'
import { SEO } from '@/components/shared/SEO'

export default function DokumenPage() {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 500)

  const { data: lampiranRapat, isLoading: loading1, error: error1, refetch: refetch1 } = useQuery({
    queryKey: ['dokumen', 'rapat', debouncedSearch],
    queryFn: () => rapatService.searchLampiran(debouncedSearch),
  })

  const { data: lampiranTL, isLoading: loading2, error: error2, refetch: refetch2 } = useQuery({
    queryKey: ['dokumen', 'tl', debouncedSearch],
    queryFn: () => tindakLanjutService.searchLampiranTL(debouncedSearch),
  })

  const allDocs = [...(lampiranRapat || []), ...(lampiranTL || [])]
    .filter((doc: any, index: number, self: any[]) => self.findIndex((d: any) => d.url === doc.url) === index)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  if (loading1 || loading2) return <LoadingState type="table" />
  if (error1 || error2) return <ErrorState onRetry={() => { refetch1(); refetch2() }} />

  return (
    <div className="space-y-6">
      <SEO title="Dokumen" />
      <PageHeader title="Dokumen" description="Semua dokumen yang terupload" />

      <SearchInput placeholder="Cari dokumen..." onSearch={setSearch} />

      {allDocs.length === 0 ? (
        <EmptyState title="Belum ada dokumen" description="Dokumen akan muncul setelah ada upload" />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {allDocs.map((doc: any) => (
            <Card key={doc.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <FileText className="h-8 w-8 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{doc.nama_file}</p>
                    <p className="text-xs text-muted-foreground">
                      {(doc.ukuran_file / 1024).toFixed(1)} KB • {formatDate(doc.created_at)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {doc.rapat?.judul || doc.tindak_lanjut?.judul || '-'}
                    </p>
                  </div>
                  <a href={doc.url} target="_blank" rel="noopener noreferrer" aria-label="Download dokumen">
                    <Button variant="ghost" size="icon">
                      <Download className="h-4 w-4" />
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
